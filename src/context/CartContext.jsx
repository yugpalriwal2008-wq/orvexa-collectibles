import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from './StoreContext';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const STORAGE_KEY = 'orvexa_cart_v1';

export function CartProvider({ children }) {
  const { settings, products, loading, showToast, refreshCatalog } = useStore();
  const { user, isVerifiedUser, clearAuthError, getIdToken } = useAuth();
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [pendingAdd, setPendingAdd] = useState(null);
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const syncReservationWithServer = useCallback(
    async (productId, targetQty) => {
      const token = await getIdToken?.();
      if (!token) return null;
      const res = await fetch('/api/cart/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity: targetQty }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || 'Could not reserve stock.');
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },
    [getIdToken]
  );

  // Real-time cart reconciliation against live inventory across all devices
  useEffect(() => {
    if (loading || !Array.isArray(products)) return;
    setItems((prev) => {
      if (prev.length === 0) return prev;
      const prodMap = new Map(products.map((p) => [p.id, p]));
      let changed = false;
      let removedName = '';
      let clampedName = '';
      let clampedStock = 0;

      const next = [];
      for (const item of prev) {
        const live = prodMap.get(item.productId);
        const reservedByMe = Math.max(0, Number(item.reservedQty || 0));
        const liveRemaining = live ? Math.max(0, Number(live.stock || 0)) : 0;
        const maxForUser = live ? liveRemaining + reservedByMe : 0;

        if (!live || maxForUser <= 0) {
          changed = true;
          if (!removedName) removedName = item.name;
          continue;
        }

        const livePrice = Number(live.priceInr ?? item.priceInr);
        const liveQty = Math.min(maxForUser, item.quantity);
        if (liveQty !== item.quantity) {
          changed = true;
          if (!clampedName) {
            clampedName = live.name || item.name;
            clampedStock = maxForUser;
          }
        }
        if (
          maxForUser !== item.stock ||
          livePrice !== item.priceInr ||
          liveQty !== item.quantity ||
          (live.name && live.name !== item.name)
        ) {
          changed = true;
          next.push({
            ...item,
            name: live.name || item.name,
            priceInr: livePrice,
            stock: maxForUser,
            quantity: liveQty,
            image: live.images?.[0] || item.image,
          });
        } else {
          next.push(item);
        }
      }

      if (removedName) {
        setTimeout(() => {
          showToast(`"${removedName}" just sold out and was removed from your cart.`);
        }, 0);
      } else if (clampedName) {
        setTimeout(() => {
          showToast(`Stock updated: only ${clampedStock} left for "${clampedName}".`);
        }, 0);
      }
      return changed ? next : prev;
    });
  }, [products, loading, showToast]);

  const commitAddItem = useCallback(
    async (live, quantity = 1, onSuccess = null) => {
      const existing = itemsRef.current.find((i) => i.productId === live.id);
      const currentQty = existing ? Number(existing.quantity || 0) : 0;
      const maxForUser = Math.max(0, Number(live.stock || 0)) + Math.max(0, Number(existing?.reservedQty || 0));
      const targetQty = Math.min(maxForUser || currentQty + quantity, currentQty + Math.max(1, quantity));

      if (targetQty <= currentQty && maxForUser <= currentQty) {
        showToast(`Maximum available quantity already in your cart.`);
        return false;
      }

      try {
        const resData = await syncReservationWithServer(live.id, targetQty);
        const reservedQty = resData ? Number(resData.reservedQty) : targetQty;
        const remainingStock = resData ? Number(resData.remainingStock) : Math.max(0, maxForUser - targetQty);
        const updatedMaxForUser = remainingStock + reservedQty;

        setItems((prev) => {
          const idx = prev.findIndex((i) => i.productId === live.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = {
              ...copy[idx],
              quantity: reservedQty,
              reservedQty,
              priceInr: Number(live.priceInr),
              stock: updatedMaxForUser,
            };
            return copy;
          }
          return [
            ...prev,
            {
              productId: live.id,
              slug: live.slug,
              name: live.name,
              brand: live.brand,
              scale: live.scale || '1:64',
              priceInr: Number(live.priceInr),
              stock: updatedMaxForUser,
              reservedQty,
              image: live.images?.[0] || '/images/cat-hypercar.jpg',
              quantity: reservedQty,
            },
          ];
        });
        showToast(`Added "${live.name}" to cart`);
        refreshCatalog({ fresh: true });
        if (typeof onSuccess === 'function') onSuccess();
        return true;
      } catch (err) {
        showToast(err?.message || 'Could not add item to cart.');
        refreshCatalog({ fresh: true });
        return false;
      }
    },
    [syncReservationWithServer, showToast, refreshCatalog]
  );

  // Automatically complete pending add-to-cart once customer signs in & is verified
  useEffect(() => {
    if (!user || !isVerifiedUser || !pendingAdd) return;
    const { product, quantity, onSuccess } = pendingAdd;
    setPendingAdd(null);
    setLoginModalOpen(false);
    commitAddItem(product, quantity, onSuccess);
  }, [user, isVerifiedUser, pendingAdd, commitAddItem]);

  function addItem(product, quantity = 1, onSuccess = null) {
    const live = products.find((p) => p.id === product?.id) || product;
    if (!live || Number(live.stock || 0) <= 0) {
      showToast('This model is currently out of stock.');
      return false;
    }
    if (!user || !isVerifiedUser) {
      clearAuthError?.();
      setPendingAdd({ product: live, quantity, onSuccess });
      setLoginModalOpen(true);
      return false;
    }
    commitAddItem(live, quantity, onSuccess);
    return true;
  }

  function closeLoginModal() {
    setLoginModalOpen(false);
    setPendingAdd(null);
    clearAuthError?.();
  }

  async function updateQuantity(productId, quantity) {
    const existing = itemsRef.current.find((i) => i.productId === productId);
    if (!existing) return;
    const live = products.find((p) => p.id === productId);
    const maxStock = live
      ? Math.max(0, Number(live.stock || 0)) + Math.max(0, Number(existing.reservedQty || 0))
      : Math.max(0, Number(existing.stock || 0));
    const targetQty = Math.min(maxStock, Math.max(0, quantity));

    try {
      const resData = await syncReservationWithServer(productId, targetQty);
      const finalQty = resData ? Number(resData.reservedQty) : targetQty;
      const remainingStock = resData ? Number(resData.remainingStock) : Math.max(0, maxStock - finalQty);

      setItems((prev) =>
        prev
          .map((item) => {
            if (item.productId !== productId) return item;
            return {
              ...item,
              stock: remainingStock + finalQty,
              reservedQty: finalQty,
              quantity: finalQty,
            };
          })
          .filter((i) => i.quantity > 0)
      );
      refreshCatalog({ fresh: true });
    } catch (err) {
      showToast(err?.message || 'Could not update quantity.');
      refreshCatalog({ fresh: true });
    }
  }

  async function removeItem(productId) {
    const existing = itemsRef.current.find((i) => i.productId === productId);
    setItems((prev) => prev.filter((i) => i.productId !== productId));
    if (existing) {
      try {
        await syncReservationWithServer(productId, 0);
        refreshCatalog({ fresh: true });
      } catch {
        refreshCatalog({ fresh: true });
      }
    }
  }

  async function clearCart({ release = false } = {}) {
    setItems([]);
    if (release) {
      try {
        const token = await getIdToken?.();
        if (token) {
          await fetch('/api/cart/release-all', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          });
        }
        refreshCatalog({ fresh: true });
      } catch {
        // ignore release errors
      }
    }
  }

  const summary = useMemo(() => {
    const count = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.priceInr * i.quantity, 0);
    const threshold = Number(settings.freeShippingThreshold || 4999);
    const flatFee = Number(settings.shippingFlatFee || 99);
    const shippingFee = subtotal === 0 || subtotal >= threshold ? 0 : flatFee;
    const total = subtotal + shippingFee;
    const freeShippingGap = Math.max(0, threshold - subtotal);
    return { count, subtotal, shippingFee, total, threshold, freeShippingGap };
  }, [items, settings]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        summary,
        loginModalOpen,
        pendingProduct: pendingAdd?.product || null,
        closeLoginModal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
