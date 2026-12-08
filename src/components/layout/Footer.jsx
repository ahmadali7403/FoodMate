import Link from "next/link";
import { FoodMateLogo } from "@/components/brand/FoodMateLogo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-text text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <FoodMateLogo light />
            <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
              FoodMate connects customers across Pakistan with local restaurants,
              popular brands, and verified home chefs. Cash on Delivery supported.
            </p>
            <div className="pt-1">
              <a
                href="#download-app"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:border-zinc-500 transition-colors"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="text-orange"
                >
                  <path d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.224-.982.61-1.335zm11.24 11.244l2.742 2.742-10.35 5.915 7.608-8.657zm3.822-2.186l2.495 1.426c.777.444.777 1.56 0 2.004l-2.495 1.426-3.035-3.034 3.035-3.034zM7.242 2.285l10.35 5.915-2.742 2.742-7.608-8.657z" />
                </svg>
                <span>GET IT ON Google Play</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Company
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Legal &amp; Policies
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-white transition-colors">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-2 border-t border-zinc-800 pt-5 text-xs text-zinc-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} FoodMate (foodmate.pk). All rights reserved.</p>
          <p>Cash on Delivery across partner kitchens</p>
        </div>
      </div>
    </footer>
  );
}
