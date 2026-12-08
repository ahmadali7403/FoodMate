"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useUpdateProfile } from "@/lib/hooks/useProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";

const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Current password is required"),
    new_password: z.string().min(6, "New password must be at least 6 characters"),
    confirm_password: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export function ChangePasswordModal({ open, onClose }) {
  const user = useAuthStore((s) => s.user);
  const addToast = useUIStore((s) => s.addToast);
  const updateProfileMutation = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      old_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      await updateProfileMutation.mutateAsync({
        id: user?.id,
        user_id: user?.id,
        old_password: values.old_password,
        new_password: values.new_password,
      });
      addToast("Password changed successfully.", "success");
      reset();
      onClose();
    } catch (err) {
      addToast(err?.message || "Could not change password.", "error");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Change Password"
      subtitle="Enter your current password and choose a new one."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-text">Current Password</label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 focus-within:border-primary focus-within:bg-surface">
            <Lock className="h-4 w-4 text-muted shrink-0" />
            <input
              type="password"
              {...register("old_password")}
              placeholder="Enter current password"
              className="w-full bg-transparent text-xs text-text focus:outline-none"
            />
          </div>
          {errors.old_password && (
            <p className="text-[11px] font-medium text-error">
              {errors.old_password.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-text">New Password</label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 focus-within:border-primary focus-within:bg-surface">
            <Lock className="h-4 w-4 text-muted shrink-0" />
            <input
              type="password"
              {...register("new_password")}
              placeholder="At least 6 characters"
              className="w-full bg-transparent text-xs text-text focus:outline-none"
            />
          </div>
          {errors.new_password && (
            <p className="text-[11px] font-medium text-error">
              {errors.new_password.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-text">
            Confirm New Password
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 focus-within:border-primary focus-within:bg-surface">
            <Lock className="h-4 w-4 text-muted shrink-0" />
            <input
              type="password"
              {...register("confirm_password")}
              placeholder="Re-enter new password"
              className="w-full bg-transparent text-xs text-text focus:outline-none"
            />
          </div>
          {errors.confirm_password && (
            <p className="text-[11px] font-medium text-error">
              {errors.confirm_password.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-bg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateProfileMutation.isPending}
            className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {updateProfileMutation.isPending ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
