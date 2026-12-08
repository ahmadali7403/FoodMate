"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Camera,
  ChevronRight,
  KeyRound,
  LogIn,
  Trash2,
  UserRound,
} from "lucide-react";
import { useProfile, useUpdateProfile } from "@/lib/hooks/useProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { ChangePasswordModal } from "@/components/account/ChangePasswordModal";
import { ErrorState } from "@/components/ui/ErrorState";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(9, "Enter a valid Pakistani phone number")
    .max(15, "Phone number is too long"),
  address: z.string().trim().min(5, "Delivery address is required"),
});

export function AccountProfilePage() {
  const { user, token, setAuth, updateUser } = useAuthStore();
  const { openAuthModal, addToast } = useUIStore();
  const isLoggedIn = Boolean(user?.id && token);

  const fileInputRef = useRef(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const {
    data: profileData,
    isLoading,
    isError,
    refetch,
  } = useProfile(user?.id, isLoggedIn);

  const updateMutation = useUpdateProfile();
  const loadedUser = profileData?.user || user;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: loadedUser?.name || "",
      email: loadedUser?.email || "",
      phone: loadedUser?.phone || "",
      address: loadedUser?.address || "",
    },
  });

  useEffect(() => {
    if (!loadedUser) return;
    reset({
      name: loadedUser.name || "",
      email: loadedUser.email || "",
      phone: loadedUser.phone || "",
      address: loadedUser.address || "",
    });
    Promise.resolve().then(() => {
      setPhotoPreview(loadedUser.photo || null);
      setPhotoFile(null);
      setRemovePhoto(false);
    });
  }, [loadedUser, reset]);

  const avatarDirty = Boolean(photoFile) || removePhoto;
  const formDirty = isDirty || avatarDirty;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setRemovePhoto(false);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCancel = () => {
    if (!loadedUser) return;
    reset({
      name: loadedUser.name || "",
      email: loadedUser.email || "",
      phone: loadedUser.phone || "",
      address: loadedUser.address || "",
    });
    setPhotoPreview(loadedUser.photo || null);
    setPhotoFile(null);
    setRemovePhoto(false);
  };

  const onSubmit = async (values) => {
    try {
      let payload;
      if (photoFile || removePhoto) {
        const fd = new FormData();
        fd.append("id", String(user.id));
        fd.append("user_id", String(user.id));
        fd.append("name", values.name);
        fd.append("email", values.email);
        fd.append("phone", values.phone);
        fd.append("address", values.address);
        if (photoFile) {
          fd.append("photo", photoFile);
        }
        if (removePhoto) {
          fd.append("remove_photo", "1");
        }
        payload = fd;
      } else {
        payload = {
          id: user.id,
          user_id: user.id,
          name: values.name,
          email: values.email,
          phone: values.phone,
          address: values.address,
        };
      }

      const res = await updateMutation.mutateAsync(payload);
      if (res?.user && res.user.id) {
        setAuth({ user: res.user, token });
      } else {
        updateUser({
          name: values.name,
          email: values.email,
          phone: values.phone,
          address: values.address,
          ...(removePhoto
            ? { photo: null }
            : photoPreview
              ? { photo: photoPreview }
              : {}),
        });
      }
      setPhotoFile(null);
      setRemovePhoto(false);
      reset(values);
      addToast("Profile updated successfully.", "success");
    } catch (err) {
      addToast(err?.message || "Could not update profile.", "error");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">Login to manage your account</h1>
          <p className="text-sm text-muted">
            Sign in to edit your profile, change your password, or manage saved
            addresses.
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
        <span>My Account</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-text">Edit Profile</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-3">
          <AccountSidebar />
        </div>

        <div className="lg:col-span-9">
          {isLoading && !loadedUser ? (
            <div className="h-96 animate-pulse rounded-2xl bg-border/60" />
          ) : isError && !loadedUser ? (
            <ErrorState
              title="Could not load profile"
              message="Please try again."
              onRetry={refetch}
            />
          ) : (
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-[var(--shadow-card)] space-y-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-text">
                    Edit Profile
                  </h1>
                  <p className="text-xs text-muted">
                    Keep your personal details and default delivery address up to date.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPasswordOpen(true)}
                  className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text hover:border-primary/40 hover:text-primary transition-colors"
                >
                  <KeyRound className="h-3.5 w-3.5 text-primary" />
                  Change Password
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Avatar Upload */}
                <div className="flex flex-wrap items-center gap-5">
                  <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-border bg-pinkSoft flex items-center justify-center">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt={loadedUser?.name || "Avatar"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound className="h-9 w-9 text-primary" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text hover:border-primary/40 transition-colors"
                      >
                        <Camera className="h-3.5 w-3.5 text-primary" />
                        Upload Photo
                      </button>

                      {photoPreview && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-error hover:bg-error/10 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-muted">
                      JPG or PNG. Appears in your Navbar and reviews.
                    </p>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text">Full Name</label>
                    <input
                      type="text"
                      {...register("name")}
                      className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                    />
                    {errors.name && (
                      <p className="text-[11px] font-medium text-error">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text">Email</label>
                    <input
                      type="email"
                      {...register("email")}
                      className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                    />
                    {errors.email && (
                      <p className="text-[11px] font-medium text-error">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text">
                      Phone Number
                    </label>
                    <div className="flex items-center overflow-hidden rounded-xl border border-border bg-bg focus-within:border-primary focus-within:bg-surface">
                      <span className="border-r border-border bg-surface px-3 py-2.5 text-xs sm:text-sm font-bold text-muted">
                        +92
                      </span>
                      <input
                        type="tel"
                        {...register("phone")}
                        placeholder="3001234567"
                        className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-text focus:outline-none"
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-[11px] font-medium text-error">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-text">
                      Delivery Address
                    </label>
                    <input
                      type="text"
                      {...register("address")}
                      placeholder="House, Street, Sector/Block, City"
                      className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                    />
                    {errors.address && (
                      <p className="text-[11px] font-medium text-error">
                        {errors.address.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Save / Cancel */}
                <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={!formDirty || updateMutation.isPending}
                    className="rounded-xl border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-text hover:bg-bg disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!formDirty || updateMutation.isPending}
                    className="rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-50 transition-colors"
                  >
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      <ChangePasswordModal
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
      />
    </div>
  );
}
