"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Home,
  LogIn,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  useAddresses,
  useDeleteAddress,
  useSetDefaultAddress,
} from "@/lib/hooks/useProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { useLocationStore } from "@/store/useLocationStore";
import { useUIStore } from "@/store/useUIStore";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { AddressDrawer } from "@/components/account/AddressDrawer";
import { Modal } from "@/components/ui/Modal";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export function SavedAddressesPage() {
  const { user, token } = useAuthStore();
  const setLocation = useLocationStore((s) => s.setLocation);
  const { openAuthModal, addToast } = useUIStore();

  const isLoggedIn = Boolean(user?.id && token);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [confirmDeleteAddr, setConfirmDeleteAddr] = useState(null);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useAddresses(user?.id, isLoggedIn);

  const deleteMutation = useDeleteAddress();
  const setDefaultMutation = useSetDefaultAddress();

  const addresses = data?.addresses || [];

  const handleDeliverHere = (addr) => {
    const label =
      addr.addressText ||
      [addr.houseNo, addr.street, addr.city].filter(Boolean).join(", ") ||
      addr.label;
    setLocation({
      lat: addr.lat || 31.5204,
      lng: addr.lng || 74.3587,
      label,
    });
    addToast(`Delivery location updated to ${addr.label}`, "success");
  };

  const handleSetDefault = async (e, addr) => {
    e.stopPropagation();
    try {
      await setDefaultMutation.mutateAsync({ id: addr.id, customerId: user.id });
      addToast(`${addr.label} set as default address.`, "success");
    } catch {
      addToast("Could not set default address.", "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteAddr) return;
    try {
      await deleteMutation.mutateAsync({
        id: confirmDeleteAddr.id,
        customerId: user.id,
      });
      addToast("Address deleted.", "delete");
      setConfirmDeleteAddr(null);
    } catch {
      addToast("Could not delete address.", "error");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">
            Login to view saved addresses
          </h1>
          <p className="text-sm text-muted">
            Sign in to add, edit, or select your saved Home and Work delivery
            locations.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-colors"
          >
            Login / Sign Up
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/account" className="hover:text-primary">
          My Account
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-text">Saved Addresses</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-3">
          <AccountSidebar />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text">
                Saved Addresses
              </h1>
              <p className="text-xs sm:text-sm text-muted mt-1">
                Manage your delivery spots and select one as your active location.
              </p>
            </div>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : isError ? (
            <ErrorState
              title="Could not load addresses"
              message="Please try again."
              onRetry={refetch}
            />
          ) : addresses.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No saved addresses yet"
              description="Add your Home, Work, or favorite spot for faster one-tap checkout."
              actionLabel="+ Add New Address"
              onAction={() => {
                setEditingAddress(null);
                setDrawerOpen(true);
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {addresses.map((addr) => {
                const Icon =
                  addr.label === "Work"
                    ? Briefcase
                    : addr.label === "Home"
                      ? Home
                      : MapPin;

                return (
                  <div
                    key={addr.id}
                    onClick={() => handleDeliverHere(addr)}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] hover:border-primary/40 cursor-pointer transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pinkSoft text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <h2 className="text-sm font-bold text-text">
                              {addr.label}
                            </h2>
                            {addr.isDefault && (
                              <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-[10px] font-bold text-success">
                                DEFAULT
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted leading-relaxed">
                            {addr.addressText ||
                              [addr.houseNo, addr.street, addr.city]
                                .filter(Boolean)
                                .join(", ")}
                          </p>
                          {addr.houseNote && (
                            <p className="text-[11px] italic text-muted">
                              Note: {addr.houseNote}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={(e) => handleSetDefault(e, addr)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Set as default
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-muted">
                          Click card to deliver here
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingAddress(addr);
                            setDrawerOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold text-text hover:border-primary/40"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteAddr(addr);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold text-error hover:bg-error/10"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Dashed "+ Add New Address" Card */}
              <button
                type="button"
                onClick={() => {
                  setEditingAddress(null);
                  setDrawerOpen(true);
                }}
                className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-bg/50 p-6 text-center hover:border-primary hover:bg-pinkSoft/20 transition-colors"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-pinkSoft text-primary">
                  <Plus className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-text">
                  + Add New Address
                </span>
                <span className="text-xs text-muted">
                  Drop a pin on the map & save details
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Slide-in Drawer */}
      <AddressDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingAddress(null);
        }}
        initialAddress={editingAddress}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(confirmDeleteAddr)}
        onClose={() => setConfirmDeleteAddr(null)}
        title="Delete Address"
        subtitle={`Remove "${confirmDeleteAddr?.label}" from saved addresses?`}
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-muted">
            {confirmDeleteAddr?.addressText}
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteAddr(null)}
              className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-bg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className="rounded-xl bg-error px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
