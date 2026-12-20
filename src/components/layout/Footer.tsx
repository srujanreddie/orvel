import React, { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import type { PageRoute } from '../../types/navigation';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onOpenSearch: () => void;
}

export function Footer({ onNavigate, onOpenSearch }: FooterProps) {
  const { brand, currency, setCurrency } = useStoreData();
  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) return;
    setSubscribedEmail(cleaned);
    setEmail('');
  };

  return (
    <footer className="bg-[#14121B] text-[#F8F6FC] pt-16 pb-8 px-6 md:px-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          {/* Newsletter */}
          <div className="md:col-span-5">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#C7B8EA] mb-2">
              Updates
            </p>
            <h2 className="font-display text-3xl font-light text-[#F8F6FC] text-balance mb-4">
              Get updates on new pieces and restocks.
            </h2>
            <form onSubmit={handleDispatch} className="mt-5 max-w-md">
              <label htmlFor="footer-dispatch-email" className="sr-only">
                Email address for updates
              </label>
              <div className="flex items-center border-b border-white/25 focus-within:border-[#C7B8EA] transition-colors pb-2">
                <input
                  id="footer-dispatch-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm text-[#F8F6FC] placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] uppercase text-[#C7B8EA] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Sign Up</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              {subscribedEmail && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#C7B8EA]">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>You&apos;re signed up ({subscribedEmail}).</span>
                </p>
              )}
            </form>
          </div>

          {/* Store Navigation Links */}
          <div className="md:col-span-3 md:col-start-7">
            <p className="text-[11px] tracking-[0.22em] uppercase text-white/55 mb-4">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Shop Jewelry
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  About Our Atelier
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Contact & Sizing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Search Catalog
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Currency */}
          <div className="md:col-span-3">
            <p className="text-[11px] tracking-[0.22em] uppercase text-white/55 mb-4">
              Contact
            </p>
            <p className="text-sm text-white/85 mb-1.5">{brand.contactEmail}</p>
            <p className="text-sm text-white/60 mb-5">{brand.atelierCity}</p>

            <div className="inline-flex items-center rounded-full border border-white/20 p-1">
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  currency === 'INR'
                    ? 'bg-[#F8F6FC] text-[#14121B]'
                    : 'text-[#D7D5E2] hover:text-white'
                }`}
              >
                INR ₹
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  currency === 'USD'
                    ? 'bg-[#F8F6FC] text-[#14121B]'
                    : 'text-[#D7D5E2] hover:text-white'
                }`}
              >
                USD $
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-xs text-white/55">
          <span>
            {brand.name} Jewelry · Free Insured Shipping
          </span>
          <span>925 Sterling Silver · 18k White Gold · 950 Platinum</span>
        </div>
      </div>
    </footer>
  );
}
