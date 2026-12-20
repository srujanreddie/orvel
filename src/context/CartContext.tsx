import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ORVEL_BRAND } from '../data/brand';
import type { AtelierReceipt, CartItem, Product } from '../types/store';
import { calculateCartSummary, calculateUnitPrice, generateReceiptId } from '../utils/storeLogic';
import { useStoreData } from './StoreDataContext';

const CART_STORAGE_KEY = 'orvel_atelier_bag_v1';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  giftBoxEnabled: boolean;
  setGiftBoxEnabled: (enabled: boolean) => void;
  giftNote: string;
  setGiftNote: (note: string) => void;
  itemCount: number;
  subtotalInr: number;
  giftBoxInr: number;
  totalInr: number;
  addToCart: (params: {
    product: Product;
    metalVariantId: string;
    size: string;
    engravingText?: string;
    quantity?: number;
  }) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
  lastReceipt: AtelierReceipt | null;
  clearReceipt: () => void;
  checkout: (recipientName: string, recipientEmail: string) => AtelierReceipt;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { currency } = useStoreData();
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [isOpen, setIsOpen] = useState(false);
  const [giftBoxEnabled, setGiftBoxEnabled] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [lastReceipt, setLastReceipt] = useState<AtelierReceipt | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const summary = useMemo(
    () => calculateCartSummary(items, giftBoxEnabled, ORVEL_BRAND.giftBoxFeeInr),
    [items, giftBoxEnabled],
  );

  const addToCart = ({
    product,
    metalVariantId,
    size,
    engravingText = '',
    quantity = 1,
  }: {
    product: Product;
    metalVariantId: string;
    size: string;
    engravingText?: string;
    quantity?: number;
  }) => {
    const cleanEngraving = engravingText.trim().slice(0, 12);
    const cartKey = `${product.id}::${metalVariantId}::${size}::${cleanEngraving}`;
    setLastReceipt(null);
    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + quantity } : i,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          product,
          metalVariantId,
          size,
          engravingText: cleanEngraving,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (cartKey: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (cartKey: string) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => {
    setItems([]);
    setGiftBoxEnabled(false);
    setGiftNote('');
  };

  const checkout = (recipientName: string, recipientEmail: string): AtelierReceipt => {
    const receiptItems = items.map((item) => {
      const variant =
        item.product.metalVariants.find((v) => v.id === item.metalVariantId) ??
        item.product.metalVariants[0];
      const unitInr = calculateUnitPrice(item.product.basePrice, variant);
      return {
        sku: item.product.sku,
        name: item.product.name,
        metalLabel: variant ? variant.label : item.product.hallmark,
        size: item.size,
        engravingText: item.engravingText,
        quantity: item.quantity,
        lineTotalInr: unitInr * item.quantity,
      };
    });

    const receipt: AtelierReceipt = {
      referenceId: generateReceiptId(),
      issuedAtIso: new Date().toISOString(),
      recipientName: recipientName.trim(),
      recipientEmail: recipientEmail.trim(),
      currency,
      items: receiptItems,
      giftBoxEnabled,
      giftNote: giftBoxEnabled ? giftNote.trim() : '',
      subtotalInr: summary.subtotalInr,
      giftBoxInr: summary.giftBoxInr,
      totalInr: summary.totalInr,
    };

    setLastReceipt(receipt);
    clearCart();
    return receipt;
  };

  const clearReceipt = () => setLastReceipt(null);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        giftBoxEnabled,
        setGiftBoxEnabled,
        giftNote,
        setGiftNote,
        itemCount: summary.itemCount,
        subtotalInr: summary.subtotalInr,
        giftBoxInr: summary.giftBoxInr,
        totalInr: summary.totalInr,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        lastReceipt,
        clearReceipt,
        checkout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
