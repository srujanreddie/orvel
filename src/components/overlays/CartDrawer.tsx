import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Minus, Plus, Printer, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import { calculateUnitPrice } from '../../utils/storeLogic';
import { ProductFallbackArt } from '../common/ProductFallbackArt';

export function CartDrawer() {
  const { brand, formatPrice } = useStoreData();
  const {
    items,
    isOpen,
    setIsOpen,
    giftBoxEnabled,
    setGiftBoxEnabled,
    giftNote,
    setGiftNote,
    subtotalInr,
    giftBoxInr,
    totalInr,
    updateQuantity,
    removeItem,
    lastReceipt,
    clearReceipt,
    checkout,
  } = useCart();

  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setStep('bag');
      setFormError('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsOpen]);

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !recipientEmail.trim().includes('@')) {
      setFormError('Please enter your name and a valid email.');
      return;
    }
    setFormError('');
    checkout(recipientName, recipientEmail);
    setRecipientName('');
    setRecipientEmail('');
    setStep('bag');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[85] bg-[#14121B]/45 backdrop-blur-[6px]"
          />

          <motion.aside
            key="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            data-testid="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[90] w-full max-w-md liquid-glass-modal text-[#14121B] flex flex-col border-l border-white/60"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#14121B]/12 flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#5B566B]">
                  {brand.name}
                </p>
                <h2 className="font-display text-2xl font-normal">
                  {lastReceipt
                    ? 'Order Confirmed'
                    : step === 'checkout'
                      ? 'Checkout'
                      : 'Your Bag'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full glass-subtle-inner flex items-center justify-center hover:bg-[#14121B] hover:text-[#F8F6FC] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {lastReceipt ? (
                <div
                  data-testid="atelier-receipt-card"
                  className="rounded-2xl liquid-glass-dark text-[#F8F6FC] p-6 space-y-5"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#D7D5E2]/15 pb-4">
                    <div>
                      <p className="text-[10px] tracking-[0.24em] uppercase text-[#C7B8EA]">
                        ORDER NUMBER
                      </p>
                      <p className="text-sm font-medium tabular-nums mt-1">
                        {lastReceipt.referenceId}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#C7B8EA]/20 text-[#C7B8EA] flex items-center justify-center">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="text-xs text-[#D7D5E2]/80 space-y-1">
                    <p>Name: {lastReceipt.recipientName}</p>
                    <p>Email: {lastReceipt.recipientEmail}</p>
                    <p className="tabular-nums">
                      Date: {new Date(lastReceipt.issuedAtIso).toLocaleString()}
                    </p>
                  </div>

                  <div className="border-t border-b border-[#D7D5E2]/15 py-4 space-y-3">
                    {lastReceipt.items.map((row, idx) => (
                      <div key={`${row.sku}-${idx}`} className="flex justify-between gap-3 text-xs">
                        <div>
                          <p className="font-medium text-white">
                            {row.name} × {row.quantity}
                          </p>
                          <p className="text-[#D7D5E2]/70">
                            {row.metalLabel} · {row.size}
                            {row.engravingText ? ` · "${row.engravingText}"` : ''}
                          </p>
                        </div>
                        <span className="tabular-nums shrink-0">
                          {formatPrice(row.lineTotalInr)}
                        </span>
                      </div>
                    ))}
                    {lastReceipt.giftBoxEnabled && (
                      <div className="flex justify-between text-xs text-[#C7B8EA]">
                        <span>Gift Box</span>
                        <span className="tabular-nums">
                          {formatPrice(lastReceipt.giftBoxInr)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>Total Paid</span>
                    <span className="tabular-nums">{formatPrice(lastReceipt.totalInr)}</span>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#D7D5E2]/30 text-xs uppercase tracking-[0.12em] hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Print</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearReceipt();
                        setIsOpen(false);
                      }}
                      className="flex-1 py-2.5 px-4 rounded-full bg-[#F8F6FC] text-[#14121B] text-xs font-medium uppercase tracking-[0.12em] hover:bg-[#ECE6F5] transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div
                  data-testid="empty-cart-state"
                  className="h-full flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-20 h-20 rounded-full border border-[#14121B]/15 flex items-center justify-center mb-6">
                    <svg
                      viewBox="0 0 64 64"
                      className="w-10 h-10 text-[#14121B]/70"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      aria-hidden="true"
                    >
                      <ellipse cx="32" cy="32" rx="22" ry="11" transform="rotate(-25 32 32)" />
                      <ellipse cx="32" cy="32" rx="14" ry="7" transform="rotate(25 32 32)" />
                    </svg>
                  </div>
                  <p className="font-display text-2xl text-[#14121B] mb-2">
                    Your bag is empty.
                  </p>
                  <p className="text-xs text-[#5B566B] max-w-xs mb-6 leading-relaxed">
                    Pick any piece to choose a metal, size, and custom note.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs tracking-[0.14em] uppercase cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : step === 'checkout' ? (
                <form id="atelier-checkout-form" onSubmit={handleCompleteOrder} className="space-y-5">
                  <p className="text-xs text-[#5B566B] leading-relaxed">
                    Enter your name and email to finish your order.
                  </p>

                  <div>
                    <label
                      htmlFor="checkout-recipient-name"
                      className="block text-[11px] font-medium tracking-[0.18em] uppercase text-[#5B566B] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="checkout-recipient-name"
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-recipient-email"
                      className="block text-[11px] font-medium tracking-[0.18em] uppercase text-[#5B566B] mb-1.5"
                    >
                      Your Email
                    </label>
                    <input
                      id="checkout-recipient-email"
                      type="email"
                      required
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {formError}
                    </p>
                  )}
                </form>
              ) : (
                <div className="space-y-5">
                  <AnimatePresence>
                    {items.map((item) => {
                      const variant =
                        item.product.metalVariants.find(
                          (v) => v.id === item.metalVariantId,
                        ) ?? item.product.metalVariants[0];
                      const unit = calculateUnitPrice(item.product.basePrice, variant);
                      return (
                        <motion.div
                          key={item.cartKey}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                          className="p-4 rounded-2xl liquid-glass-inner space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              {item.product.images[0] ? (
                                <img
                                  src={item.product.images[0]}
                                  alt={item.product.name}
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-14 rounded-xl object-cover bg-[#15121D] shrink-0"
                                />
                              ) : (
                                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                                  <ProductFallbackArt product={item.product} compact />
                                </div>
                              )}
                              <div className="min-w-0">
                                <h3 className="font-display text-xl text-[#14121B] leading-snug">
                                  {item.product.name}
                                </h3>
                                <p className="text-xs text-[#5B566B]">
                                  {variant.label} · {item.size}
                                </p>
                                {item.engravingText && (
                                  <p className="text-[11px] tracking-[0.1em] uppercase text-[#14121B] mt-1">
                                    Engraving: &ldquo;{item.engravingText}&rdquo;
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label={`Remove ${item.product.name}`}
                              className="text-[#5B566B] hover:text-[#14121B] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#14121B]/8">
                            <div className="inline-flex items-center gap-2 rounded-full glass-subtle-inner px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, -1)}
                                aria-label={`Decrease quantity of ${item.product.name}`}
                                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#ECE6F5] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <span className="text-xs font-medium tabular-nums w-5 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, 1)}
                                aria-label={`Increase quantity of ${item.product.name}`}
                                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#ECE6F5] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                            <span className="text-sm font-medium tabular-nums">
                              {formatPrice(unit * item.quantity)}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {/* Frosted-Cube Gift Box Option */}
                  <div className="p-4 rounded-2xl liquid-glass-inner space-y-3">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="flex items-center gap-2.5 text-xs font-medium text-[#14121B]">
                        <input
                          type="checkbox"
                          checked={giftBoxEnabled}
                          onChange={(e) => setGiftBoxEnabled(e.target.checked)}
                          data-testid="gift-box-toggle"
                          className="accent-[#14121B] w-4 h-4"
                        />
                        <span>Add Gift Box</span>
                      </span>
                      <span className="text-xs tabular-nums text-[#5B566B]">
                        +{formatPrice(brand.giftBoxFeeInr)}
                      </span>
                    </label>

                    {giftBoxEnabled && (
                      <div>
                        <label htmlFor="gift-note-input" className="sr-only">
                          Gift message
                        </label>
                        <input
                          id="gift-note-input"
                          type="text"
                          maxLength={100}
                          value={giftNote}
                          onChange={(e) => setGiftNote(e.target.value)}
                          placeholder="Add a gift message (optional)"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#14121B]/15 text-xs focus:outline-none focus:border-[#14121B]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && !lastReceipt && (
              <div className="px-6 py-5 border-t border-[#14121B]/12 bg-white/24 space-y-4">
                <div className="space-y-1.5 text-xs text-[#5B566B]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#14121B]">
                      {formatPrice(subtotalInr)}
                    </span>
                  </div>
                  {giftBoxEnabled && (
                    <div className="flex justify-between">
                      <span>Gift Box</span>
                      <span className="tabular-nums text-[#14121B]">
                        {formatPrice(giftBoxInr)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-medium text-[#14121B] pt-2 border-t border-[#14121B]/10">
                    <span>Total</span>
                    <span className="tabular-nums">{formatPrice(totalInr)}</span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    data-testid="proceed-checkout-btn"
                    className="w-full py-3.5 px-6 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 hover:bg-[#272334] transition-colors cursor-pointer"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="glass-subtle-inner px-5 py-3.5 rounded-full text-xs font-medium uppercase tracking-[0.12em] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="atelier-checkout-form"
                      data-testid="confirm-atelier-order-btn"
                      className="flex-1 py-3.5 px-6 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#272334] transition-colors cursor-pointer"
                    >
                      Place Order
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
