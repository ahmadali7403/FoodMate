"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  Tag,
  UserRound,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { FoodMateLogo } from "@/components/brand/FoodMateLogo";
import { useUIStore } from "@/store/useUIStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthBanner } from "@/lib/hooks/useDiscovery";
import { DEFAULT_AUTH_BANNER } from "@/lib/api/mappers";
import {
  forgotPassword,
  requestOtpSignin,
  resetPassword,
  signinCustomer,
  signupCustomer,
  verifyOtpSignin,
} from "@/lib/api/auth";
import { getOrCreateDeviceId } from "@/utils/device";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().min(9, "Enter a valid Pakistani phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string().min(8, "Confirm your password"),
    referral_code: z.string().optional(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

function OtpSixBoxInput({ value, onChange }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const updateAt = (index, char) => {
    const clean = char.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      onChange(next.join(""));
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6);
      onChange(pasted);
      const targetIdx = Math.min(5, pasted.length - 1);
      inputsRef.current[targetIdx]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean;
    onChange(next.join(""));
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={digit}
          onChange={(e) => updateAt(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`OTP digit ${idx + 1}`}
          className="h-11 w-full rounded-xl border border-border bg-bg text-center text-base font-bold text-text focus:border-primary focus:bg-surface focus:outline-none"
        />
      ))}
    </div>
  );
}

export function AuthModal() {
  const router = useRouter();
  const {
    authModal,
    authRedirectTo,
    authOnSuccess,
    openAuthModal,
    closeAuthModal,
    addToast,
  } = useUIStore();
  const setSession = useAuthStore((s) => s.setSession);
  const { data: authBannerData = DEFAULT_AUTH_BANNER } = useAuthBanner();
  const hasAuthBanner = Boolean(authBannerData?.authBanner);

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // OTP & Forgot Password state
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // Forgot Password 3-step state: 1=email, 2=otp, 3=new password
  const [forgotStep, setForgotStep] = useState(1);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirm_password: "",
      referral_code: "",
    },
  });

  useEffect(() => {
    if (!authModal) return;
    Promise.resolve().then(() => {
      setError(null);
      setOtpSent(false);
      setOtpCode("");
      setResendTimer(0);
      setForgotStep(1);
      setNewPassword("");
      setConfirmNewPassword("");
    });
  }, [authModal]);

  useEffect(() => {
    if (resendTimer <= 0) return undefined;
    const t = setTimeout(() => setResendTimer((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const finishAuthSuccess = async (userObj) => {
    await setSession(userObj, userObj.token);
    addToast(`Welcome, ${userObj.name?.split(" ")[0] || "Customer"}!`, "success");
    const dest = authRedirectTo;
    const callback = authOnSuccess;
    closeAuthModal();
    if (typeof callback === "function") {
      callback(userObj);
    } else if (dest) {
      router.push(dest);
    }
  };

  const onLoginSubmit = loginForm.handleSubmit(async (values) => {
    setError(null);
    setLoading(true);
    try {
      const res = await signinCustomer({
        email: values.email.trim(),
        password: values.password,
        device_id: getOrCreateDeviceId(),
      });
      if (res?.user) {
        await finishAuthSuccess(res.user);
      } else {
        setError(res?.message || "Invalid email or password.");
      }
    } catch (err) {
      setError(err?.message || "Sign in failed.");
    } finally {
      setLoading(false);
    }
  });

  const onSignupSubmit = signupForm.handleSubmit(async (values) => {
    setError(null);
    setLoading(true);
    try {
      await signupCustomer({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        country_code: "+92",
        password: values.password,
        confirm_password: values.confirm_password,
        device_id: getOrCreateDeviceId(),
        referral_code: values.referral_code?.trim() || undefined,
      });
      addToast("Account created! Please sign in.", "success");
      openAuthModal("login", authRedirectTo, authOnSuccess);
    } catch (err) {
      setError(err?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  });

  const handleSendOtp = async (isForgot = false) => {
    setError(null);
    if (!otpEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(otpEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      if (isForgot) {
        await forgotPassword(otpEmail.trim());
        setForgotStep(2);
        addToast("Reset code sent to your email.", "info");
      } else {
        await requestOtpSignin(otpEmail.trim());
        setOtpSent(true);
        addToast("6-digit OTP sent to your email.", "info");
      }
      setResendTimer(30);
    } catch (err) {
      setError(err?.message || "Could not send code.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLoginSubmit = async (e) => {
    e.preventDefault();
    if (!otpSent) {
      await handleSendOtp(false);
      return;
    }
    if (otpCode.trim().length < 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await verifyOtpSignin({
        email: otpEmail.trim(),
        otp: otpCode.trim(),
        device_id: getOrCreateDeviceId(),
      });
      if (res?.user) {
        await finishAuthSuccess(res.user);
      } else {
        setError(res?.message || "Invalid OTP code.");
      }
    } catch (err) {
      setError(err?.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (forgotStep === 1) {
      await handleSendOtp(true);
      return;
    }

    if (forgotStep === 2) {
      if (otpCode.trim().length < 6) {
        setError("Enter the 6-digit reset code sent to your email.");
        return;
      }
      setForgotStep(3);
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword({
        email: otpEmail.trim(),
        otp: otpCode.trim(),
        new_password: newPassword,
      });
      addToast("Password reset! Please log in.", "success");
      openAuthModal("login", authRedirectTo, authOnSuccess);
    } catch (err) {
      setError(err?.message || "Could not reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={Boolean(authModal)}
      onClose={closeAuthModal}
      maxWidth="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Left Pink / Admin-Configurable Banner Panel */}
        <div
          className={`group hidden md:flex md:col-span-5 relative overflow-hidden flex-col justify-between rounded-2xl p-6 border ${
            hasAuthBanner
              ? "bg-[#141820] border-border text-white"
              : "bg-gradient-to-br from-pinkSoft via-[#FDE8EC] to-[#FFF5F7] border-primary/15 text-text"
          }`}
        >
          {hasAuthBanner && (
            <>
              <img
                src={authBannerData.authBanner}
                alt="FoodMate welcome banner"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/45"
              />
            </>
          )}

          <div className="relative space-y-4">
            <FoodMateLogo asLink={false} />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-bold text-primary shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-orange" />
              {authBannerData.authBadge}
            </div>
            <h2
              className={`text-xl font-bold leading-snug ${
                hasAuthBanner ? "text-white" : "text-text"
              }`}
            >
              {authBannerData.authTitle}
            </h2>
            <p
              className={`text-xs leading-relaxed ${
                hasAuthBanner ? "text-white/85" : "text-muted"
              }`}
            >
              {authBannerData.authSubtitle}
            </p>
          </div>

          <ul
            className={`relative space-y-2.5 text-xs pt-6 ${
              hasAuthBanner ? "text-white" : "text-text"
            }`}
          >
            {(authBannerData.authBullets || []).map((bullet, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    hasAuthBanner ? "text-amber-400" : "text-primary"
                  }`}
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-4">
          {/* Tabs */}
          {authModal !== "forgot" && (
            <div className="grid grid-cols-3 rounded-xl bg-bg p-1 border border-border text-xs font-semibold">
              {[
                { id: "login", label: "Login" },
                { id: "signup", label: "Sign Up" },
                { id: "otp", label: "Login with OTP" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openAuthModal(t.id, authRedirectTo, authOnSuccess)}
                  className={`rounded-lg py-2 transition-colors ${
                    authModal === t.id
                      ? "bg-surface text-primary shadow-sm font-bold"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-error/30 bg-error/10 px-3.5 py-2.5 text-xs font-medium text-error"
            >
              {error}
            </div>
          )}

          {/* LOGIN TAB */}
          {authModal === "login" && (
            <form onSubmit={onLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-text mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="email"
                    {...loginForm.register("email")}
                    placeholder="ali.khan@email.com"
                    className="w-full rounded-xl border border-border bg-bg py-2.5 pl-9 pr-3 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-[11px] text-error">
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-text">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal("forgot", authRedirectTo, authOnSuccess)
                    }
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...loginForm.register("password")}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-border bg-bg py-2.5 pl-9 pr-9 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-[11px] text-error">
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? "Signing in..." : "Login"}</span>
              </button>
            </form>
          )}

          {/* SIGN UP TAB */}
          {authModal === "signup" && (
            <form onSubmit={onSignupSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-text mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    {...signupForm.register("name")}
                    placeholder="Ali Khan"
                    className="w-full rounded-xl border border-border bg-bg py-2 pl-9 pr-3 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
                {signupForm.formState.errors.name && (
                  <p className="mt-1 text-[11px] text-error">
                    {signupForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    {...signupForm.register("email")}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                  {signupForm.formState.errors.email && (
                    <p className="mt-1 text-[11px] text-error">
                      {signupForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-text mb-1">
                    Phone
                  </label>
                  <div className="flex items-center overflow-hidden rounded-xl border border-border bg-bg focus-within:border-primary focus-within:bg-surface">
                    <span className="border-r border-border bg-surface px-2.5 py-2 text-xs font-bold text-muted">
                      +92
                    </span>
                    <input
                      type="tel"
                      {...signupForm.register("phone")}
                      placeholder="3001234567"
                      className="w-full bg-transparent px-2.5 py-2 text-xs sm:text-sm text-text focus:outline-none"
                    />
                  </div>
                  {signupForm.formState.errors.phone && (
                    <p className="mt-1 text-[11px] text-error">
                      {signupForm.formState.errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    {...signupForm.register("password")}
                    placeholder="Min 6 chars"
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                  {signupForm.formState.errors.password && (
                    <p className="mt-1 text-[11px] text-error">
                      {signupForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-text mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    {...signupForm.register("confirm_password")}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                  {signupForm.formState.errors.confirm_password && (
                    <p className="mt-1 text-[11px] text-error">
                      {signupForm.formState.errors.confirm_password.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-text mb-1">
                  Referral Code (Optional)
                </label>
                <div className="relative">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    {...signupForm.register("referral_code")}
                    placeholder="Optional friend code"
                    className="w-full rounded-xl border border-border bg-bg py-2 pl-9 pr-3 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? "Creating Account..." : "Create Account"}</span>
              </button>
            </form>
          )}

          {/* LOGIN WITH OTP TAB */}
          {authModal === "otp" && (
            <form onSubmit={handleOtpLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="email"
                    required
                    disabled={otpSent}
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-border bg-bg py-2.5 pl-9 pr-3 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none disabled:opacity-70"
                  />
                </div>
              </div>

              {otpSent && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-text">
                      Enter 6-Digit OTP
                    </label>
                    {resendTimer > 0 ? (
                      <span className="text-[11px] font-medium text-muted">
                        Resend in {resendTimer}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp(false)}
                        className="text-[11px] font-bold text-primary hover:underline"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                  <OtpSixBoxInput value={otpCode} onChange={setOtpCode} />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {loading
                    ? "Please wait..."
                    : otpSent
                      ? "Verify & Login"
                      : "Send 6-Digit OTP"}
                </span>
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FLOW WITH STEP INDICATOR */}
          {authModal === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-text flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4 text-primary" />
                  Reset Password
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    openAuthModal("login", authRedirectTo, authOnSuccess)
                  }
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Back to Login
                </button>
              </div>

              {/* 3-Step Indicator */}
              <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold">
                {["1. Email", "2. Verify OTP", "3. New Password"].map(
                  (lbl, idx) => {
                    const stepNum = idx + 1;
                    const active = forgotStep === stepNum;
                    const done = forgotStep > stepNum;
                    return (
                      <div
                        key={lbl}
                        className={`rounded-lg border px-2 py-1.5 text-center ${
                          active
                            ? "border-primary bg-pinkSoft text-primary"
                            : done
                              ? "border-success/30 bg-success/10 text-success"
                              : "border-border bg-bg text-muted"
                        }`}
                      >
                        {lbl}
                      </div>
                    );
                  }
                )}
              </div>

              {forgotStep === 1 && (
                <div>
                  <label className="block text-xs font-bold text-text mb-1">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
              )}

              {forgotStep === 2 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-text">
                      Enter 6-Digit Code
                    </label>
                    {resendTimer > 0 ? (
                      <span className="text-[11px] text-muted">
                        Resend in {resendTimer}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp(true)}
                        className="text-[11px] font-bold text-primary hover:underline"
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                  <OtpSixBoxInput value={otpCode} onChange={setOtpCode} />
                </div>
              )}

              {forgotStep === 3 && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-text mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs sm:text-sm text-text focus:border-primary focus:bg-surface focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {forgotStep === 1
                    ? "Send Reset Code"
                    : forgotStep === 2
                      ? "Continue"
                      : "Reset Password"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}
