import React, { useState } from 'react';
import { Check, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { RING_SIZES_CHART } from '../../data/storeContent';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Ring Sizing');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim().includes('@') || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="pt-24 pb-24 px-6 md:px-10 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto pb-14 border-b border-[#14121B]/12">
        <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#5B566B] mb-3">
          Concierge & Support
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-light tracking-[-0.02em] leading-[1.04] text-balance">
          We’re here to help you choose the right piece.
        </h1>
        <p className="mt-4 text-sm text-[#5B566B] leading-relaxed">
          Have a question about ring sizing, custom 3D engraving, or an order? Send our studio team a note below.
        </p>
      </div>

      <div className="py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Contact Form */}
        <div className="lg:col-span-7 liquid-glass-surface p-6 md:p-8 rounded-3xl">
          <h2 className="font-display text-2xl text-[#14121B] mb-2">Send an Inquiry</h2>
          <p className="text-xs text-[#5B566B] mb-6">
            Our atelier jewelers reply within 24 business hours.
          </p>

          {submitted ? (
            <div className="p-6 rounded-2xl liquid-glass-inner border-emerald-500/30 text-center space-y-3">
              <span className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <Check className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl text-[#14121B]">Inquiry Received</h3>
              <p className="text-xs text-[#5B566B] leading-relaxed">
                Thank you! Your message has been routed to our studio team. We will email you back shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 text-xs text-[#14121B] underline hover:no-underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#5B566B] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/65 border border-[#14121B]/15 text-sm focus:outline-none focus:border-[#14121B]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#5B566B] mb-1.5"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/65 border border-[#14121B]/15 text-sm focus:outline-none focus:border-[#14121B]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#5B566B] mb-1.5"
                >
                  Inquiry Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/65 border border-[#14121B]/15 text-sm focus:outline-none focus:border-[#14121B] cursor-pointer"
                >
                  <option value="Ring Sizing">Ring & Chain Sizing</option>
                  <option value="Custom Engraving">Custom 3D Laser Engraving</option>
                  <option value="Order Status">Order Status & Shipping</option>
                  <option value="General Question">General Jewelry Care & Materials</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#5B566B] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what piece you are considering or what you need help with..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/65 border border-[#14121B]/15 text-sm focus:outline-none focus:border-[#14121B] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#272334] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>

        {/* Right: Studio Details & Hours */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 md:p-8 rounded-3xl liquid-glass-surface space-y-5">
            <h2 className="font-display text-2xl text-[#14121B]">Studio Locations</h2>

            <div className="space-y-4 text-xs text-[#14121B]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#14121B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Mumbai Atelier</p>
                  <p className="text-[#5B566B]">Fort Heritage Quarter, Mumbai</p>
                  <p className="text-[#5B566B] mt-0.5">Mon–Fri: 10:00 – 18:00 IST</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#14121B]/8">
                <MapPin className="w-4 h-4 text-[#14121B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Antwerp Studio</p>
                  <p className="text-[#5B566B]">Hoveniersstraat, Diamond Quarter, Antwerp</p>
                  <p className="text-[#5B566B] mt-0.5">Mon–Fri: 09:00 – 17:00 CET</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#14121B]/8">
                <Mail className="w-4 h-4 text-[#14121B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Direct Email</p>
                  <p className="text-[#5B566B]">hello@orvel.studio</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#14121B]/8">
                <Phone className="w-4 h-4 text-[#14121B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Client Hotline</p>
                  <p className="text-[#5B566B]">+91 (022) 8400-ORVEL</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl liquid-glass-surface flex items-start gap-3.5">
            <MessageSquare className="w-5 h-5 text-[#14121B] shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-semibold text-[#14121B]">Need a Custom Size?</p>
              <p className="text-[#5B566B] mt-1 leading-relaxed">
                If your size is not listed in our standard sizes, simply mention your preferred millimeter measurement in the message form and we will cast it for you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ring & Chain Sizing Chart Table */}
      <section className="mt-12 pt-14 border-t border-[#14121B]/12">
        <div className="max-w-2xl mb-8">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#5B566B] mb-2">
            International Sizing
          </p>
          <h2 className="font-display text-3xl font-normal text-[#14121B]">
            Ring Sizing Chart
          </h2>
          <p className="mt-2 text-xs text-[#5B566B] leading-relaxed">
            Compare standard US, UK, and European sizes by inside millimeter diameter to find your exact fit.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl liquid-glass-surface">
          <table className="w-full text-xs text-left">
            <thead className="bg-white/45 text-[#14121B] border-b border-[#14121B]/10">
              <tr>
                <th className="py-3.5 px-4 font-semibold">US Size</th>
                <th className="py-3.5 px-4 font-semibold">UK / Australia</th>
                <th className="py-3.5 px-4 font-semibold">EU / France</th>
                <th className="py-3.5 px-4 font-semibold">Inside Diameter (mm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14121B]/8">
              {RING_SIZES_CHART.map((row) => (
                <tr key={row.usSize} className="hover:bg-white/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-[#14121B]">{row.usSize}</td>
                  <td className="py-3 px-4 text-[#5B566B]">{row.ukSize}</td>
                  <td className="py-3 px-4 text-[#5B566B]">{row.euSize}</td>
                  <td className="py-3 px-4 tabular-nums font-medium text-[#14121B]">
                    {row.diameterMm}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
