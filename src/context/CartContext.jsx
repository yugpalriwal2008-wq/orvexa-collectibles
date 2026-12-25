import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useStore } from './StoreContext';

const CartContext = createContext(null);
const STORAGE_KEY = 'orvexa_cart_v1';

export function CartProvider({ children }) {
  const { settings, products, loading, showToast } = useStore();
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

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
        if (!live || Number(live.stock || 0) <= 0) {
          changed = true;
          if (!removedName) removedName = item.name;
          continue;
        }
        const liveStock = Number(live.stock || 0);
        const livePrice = Number(live.priceInr ?? item.priceInr);
        const liveQty = Math.min(liveStock, item.quantity);
        if (liveQty !== item.quantity) {
          changed = true;
          if (!clampedName) {
            clampedName = live.name || item.name;
            clampedStock = liveStock;
          }
        }
        if (
          liveStock !== item.stock ||
          livePrice !== item.priceInr ||
          liveQty !== item.quantity ||
          (live.name && live.name !== item.name)
        ) {
          changed = true;
          next.push({
            ...item,
            name: live.name || item.name,
            priceInr: livePrice,
            stock: liveStock,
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

  function addItem(product, quantity = 1) {
    const live = products.find((p) => p.id === product?.id) || product;
    if (!live || Number(live.stock || 0) <= 0) {
      showToast('This model is currently out of stock.');
      return false;
    }
    const maxStock = Number(live.stock || 0);
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === live.id);
      if (idx >= 0) {
        const nextQty = Math.min(maxStock, prev[idx].quantity + quantity);
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: nextQty,
          priceInr: Number(live.priceInr),
          stock: maxStock,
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
          stock: maxStock,
          image: live.images?.[0] || '/images/cat-hypercar.jpg',
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        },
      ];
    });
    showToast(`Added "${live.name}" to cart`);
    return true;
  }

  function updateQuantity(productId, quantity) {
    const live = products.find((p) => p.id === productId);
    const liveStock = live ? Number(live.stock || 0) : null;
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const maxStock = liveStock !== null ? liveStock : Number(item.stock || 0);
          if (maxStock <= 0) return { ...item, quantity: 0 };
          const clamped = Math.min(maxStock, Math.max(0, quantity));
          return { ...item, stock: maxStock, quantity: clamped };
        })
        .filter((i) => i.quantity > 0)
    );
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setItems([]);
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
      value={{ items, addItem, updateQuantity, removeItem, clearCart, summary }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
