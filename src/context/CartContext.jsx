import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useStore } from './StoreContext';

const CartContext = createContext(null);
const STORAGE_KEY = 'orvexa_cart_v1';

export function CartProvider({ children }) {
  const { settings, showToast } = useStore();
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

  function addItem(product, quantity = 1) {
    if (!product || Number(product.stock || 0) <= 0) {
      showToast('This model is currently out of stock.');
      return false;
    }
    const maxStock = Number(product.stock || 1);
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id);
      if (idx >= 0) {
        const nextQty = Math.min(maxStock, prev[idx].quantity + quantity);
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: nextQty,
          priceInr: Number(product.priceInr),
          stock: maxStock,
        };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          scale: product.scale || '1:64',
          priceInr: Number(product.priceInr),
          stock: maxStock,
          image: product.images?.[0] || '/images/cat-hypercar.jpg',
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        },
      ];
    });
    showToast(`Added "${product.name}" to cart`);
    return true;
  }

  function updateQuantity(productId, quantity) {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const clamped = Math.min(Number(item.stock || 25), Math.max(0, quantity));
          return { ...item, quantity: clamped };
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
    const threshold = Number(settings.freeShippingThreshold || 1999);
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
