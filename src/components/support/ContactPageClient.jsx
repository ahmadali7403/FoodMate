"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, Mail, MapPin, Phone, Send } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

const CONTACT_KEY = "foodmate_contact_messages";

const FAQS = [
  {
    q: "What payment methods does FoodMate support?",
    a: "FoodMate currently supports Cash on Delivery (COD) for all delivery and pick-up orders so you can pay safely at your doorstep.",
  },
  {
    q: "How does the 30% Welcome Offer work?",
    a: "New customers automatically receive 30% off on their first 3 orders (or via promo code WELCOME30). Your remaining eligible orders are shown directly at checkout.",
  },
  {
    q: "Can I cancel an order after placing it?",
    a: "Yes. You can cancel an order directly from the Order Tracking page while its status is Pending. If the restaurant does not accept within 5 minutes, it auto-cancels.",
  },
  {
    q: "What are Home Chefs on FoodMate?",
    a: "Home Chefs are verified home-based kitchens preparing fresh, hygienic ghar ka khana daily in small batches.",
  },
  {
    q: "How can I delete my FoodMate account?",
    a: "Visit the Delete Account page from your Account settings or footer (/delete-account) to permanently remove your account and saved data.",
  },
];

export function ContactPageClient() {
  const addToast = useUIStore((s) => s.addToast);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    // TODO: Wire to real customer support API endpoint when available
    try {
      const existing = JSON.parse(window.localStorage.getItem(CONTACT_KEY) || "[]");
      existing.push({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      window.localStorage.setItem(CONTACT_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage errors
    }

    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
    addToast("Message received! Our support team will reply soon.", "success");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          Customer Support
        </span>
        <h1 className="text-3xl font-bold text-text">Contact Us</h1>
        <p className="text-sm text-muted leading-relaxed">
          Have a question about an order, a partner kitchen, or your account? Send
          us a message or check our frequently asked questions below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Contact Form */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-[var(--shadow-card)] space-y-5">
          <h2 className="text-lg font-bold text-text">Send a Message</h2>

          {submitted && (
            <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 p-3.5 text-xs font-semibold text-success">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Thanks for reaching out! We have logged your message.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-text">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ali Khan"
                  className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-text">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-text">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <a
                href="mailto:support@foodmate.pk"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Or email support@foodmate.pk directly
              </a>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </div>
          </form>
        </div>

        {/* Direct Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pinkSoft text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">Email Support</h3>
              <p className="text-xs text-muted mt-0.5">support@foodmate.pk</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pinkSoft text-primary">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">Helpline</h3>
              <p className="text-xs text-muted mt-0.5">+92 42 3576 1234 (9 AM – 11 PM)</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pinkSoft text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">Head Office</h3>
              <p className="text-xs text-muted mt-0.5">Gulberg III, Lahore, Pakistan</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-text">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-text hover:bg-bg/60 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-border/60 px-5 py-3.5 text-xs sm:text-sm text-muted leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
