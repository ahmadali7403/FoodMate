"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  LogIn,
  ShieldAlert,
} from "lucide-react";
import { useDeleteAccount } from "@/lib/hooks/useProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";

export function DeleteAccountPage() {
  const { user, token, logout } = useAuthStore();
  const clearCart = useCartStore((s) => s.clearCart);
  const { openAuthModal, addToast } = useUIStore();
  const deleteAccountMutation = useDeleteAccount();

  const isLoggedIn = Boolean(user?.id && token);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [blockError, setBlockError] = useState("");
  const [deletedSuccess, setDeletedSuccess] = useState(false);

  useEffect(() => {
    if (!isLoggedIn && !deletedSuccess) {
      openAuthModal("login", "/delete-account");
    }
  }, [isLoggedIn, deletedSuccess, openAuthModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setBlockError("");

    if (!password.trim()) {
      setPasswordError("Please enter your password to confirm.");
      return;
    }
    if (!confirmed) return;

    try {
      await deleteAccountMutation.mutateAsync({
        customerId: user.id,
        password,
      });
      await logout();
      clearCart();
      setDeletedSuccess(true);
      addToast("Your FoodMate account has been deleted.", "info");
    } catch (err) {
      if (err?.error === "wrong_password" || err?.status === 403) {
        setPasswordError(err?.message || "Incorrect password.");
      } else {
        setBlockError(
          err?.message ||
            "Could not delete your account right now. Please try again."
        );
      }
    }
  };

  if (deletedSuccess) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-text">Account Deleted</h1>
            <p className="text-sm text-muted leading-relaxed">
              Your FoodMate profile, saved addresses, and order history have been
              permanently removed. Thank you for trying FoodMate.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
          >
            <Home className="h-4 w-4" />
            Go to Homepage
          </Link>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">
            Login required to delete account
          </h1>
          <p className="text-sm text-muted">
            To protect your account security, please sign in with your FoodMate
            credentials before requesting permanent account deletion.
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openAuthModal("login", "/delete-account")}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-colors"
            >
              Login to Continue
            </button>
            <Link
              href="/"
              className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text hover:bg-bg transition-colors"
            >
              Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const canSubmit =
    Boolean(password.trim()) && confirmed && !deleteAccountMutation.isPending;

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-[var(--shadow-card)] space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-text">Delete Your Account</h1>
          <p className="text-xs sm:text-sm text-muted">
            Signed in as <strong className="text-text">{user.email}</strong>
          </p>
        </div>

        {/* Red Warning Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-error/30 bg-error/10 p-4 text-error">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <p className="font-bold">This action is permanent and irreversible</p>
            <p className="text-error/90">
              Once deleted, your FoodMate account cannot be recovered or
              reopened.
            </p>
          </div>
        </div>

        {/* What you will lose */}
        <div className="rounded-2xl border border-border bg-bg p-4 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wide text-text">
            What you will lose
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-muted">
            <li className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-error shrink-0" />
              <span>Your complete order history and active order records</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-error shrink-0" />
              <span>All saved delivery addresses (Home, Work, Other)</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-error shrink-0" />
              <span>Profile settings and favorite restaurants list</span>
            </li>
          </ul>
        </div>

        {blockError && (
          <div className="rounded-xl border border-error/30 bg-error/10 p-3.5 text-xs font-semibold text-error">
            {blockError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text">
              Enter your password to confirm
            </label>
            <div className="relative flex items-center rounded-xl border border-border bg-bg px-3.5 py-2.5 focus-within:border-primary focus-within:bg-surface">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError("");
                }}
                placeholder="Your current password"
                className="w-full bg-transparent text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none pr-8"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-muted hover:text-text"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {passwordError && (
              <p className="text-xs font-medium text-error">{passwordError}</p>
            )}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-text cursor-pointer select-none">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 accent-error"
            />
            <span>
              I understand that deleting my account will permanently erase my
              order history, saved addresses, and profile settings.
            </span>
          </label>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2 border-t border-border">
            <Link
              href="/account"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-text hover:bg-bg transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-error px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 transition-opacity"
            >
              {deleteAccountMutation.isPending
                ? "Deleting Account..."
                : "Delete my account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
