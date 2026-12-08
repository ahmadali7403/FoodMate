"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LogOut, MapPin, ReceiptText, UserRound } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { logout as apiLogout } from "@/lib/api/auth";

const ACCOUNT_LINKS = [
  { href: "/account", label: "Edit Profile", icon: UserRound },
  { href: "/orders", label: "My Orders", icon: ReceiptText },
  { href: "/favorites", label: "Favorite Restaurants", icon: Heart },
  { href: "/account/addresses", label: "Saved Addresses", icon: MapPin },
];

export function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);

  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch {
      // Clear local session regardless
    }
    logout();
    addToast("Signed out successfully.", "info");
    router.push("/");
  };

  return (
    <aside className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] space-y-4">
      {user && (
        <div className="flex items-center gap-3 border-b border-border pb-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pinkSoft text-sm font-bold text-primary">
            {(user.name || "U").slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-text truncate">{user.name}</p>
            <p className="text-[11px] text-muted truncate">{user.email}</p>
          </div>
        </div>
      )}

      <nav className="space-y-1" aria-label="Account navigation">
        {ACCOUNT_LINKS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-pinkSoft text-primary"
                  : "text-text hover:bg-bg hover:text-primary"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-error hover:bg-error/10 transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}
