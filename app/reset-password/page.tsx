"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  LockKeyhole,
  ShieldCheck,
  Zap,
} from "lucide-react";

const itemVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.15,
    },
  },
};

export default function ResetPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const storedEmail = sessionStorage.getItem("resetEmail");
    const storedCode = sessionStorage.getItem("resetCode");
    const verified = sessionStorage.getItem("resetVerified");

    if (!storedEmail || !storedCode || verified !== "true") {
  router.replace("/forgot-password");
  return;
}

    setEmail(storedEmail);
    setCode(storedCode);
  }, [router]);

  const passwordRules = useMemo(
    () => ({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    }),
    [password]
  );

  const isStrongPassword = Object.values(passwordRules).every(Boolean);

  const passwordMatch =
    password === confirmPassword && confirmPassword.length > 0;

  const getErrorText = (error: any) => {
  const status = error.response?.status;
  const data = error.response?.data;
  const path = data?.path;

  if (path?.includes("verify-reset-code")) {
    return "Wrong verification code";
  }

  if (status === 500) {
    return "Wrong verification code";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (data?.error) {
    return data.error;
  }

  return "Something went wrong";
};

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isStrongPassword || !passwordMatch) return;

    try {
      setLoading(true);
      setErrorMessage("");

      await api.post("/api/auth/reset-password", {
        email,
        code,
        newPassword: password,
      });

      sessionStorage.removeItem("resetEmail");
      sessionStorage.removeItem("resetCode");

      router.push("/signin");
    } catch (error: any) {
      console.log("Reset password error:", error.response?.data);
      setErrorMessage(getErrorText(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#03050d] px-4 py-8 text-white sm:px-6 md:py-10">
      <div className="absolute left-[-120px] top-[-120px] h-[520px] w-[520px] rounded-full bg-blue-600/20 blur-[150px]" />
      <div className="absolute bottom-[-120px] right-[-120px] h-[520px] w-[520px] rounded-full bg-purple-600/25 blur-[150px]" />

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-[1500px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_0_70px_rgba(168,85,247,0.18)] backdrop-blur-xl md:rounded-[34px] md:grid-cols-2">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="hidden border-r border-white/10 bg-gradient-to-b from-blue-950/30 to-purple-950/20 p-8 md:flex md:flex-col md:p-14"
        >
          <motion.div variants={itemVariants}>
            <Link
              href="/"
              className="mb-12 flex w-fit items-center gap-3 md:mb-16 md:gap-4"
            >
<img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />
              <h1 className="text-2xl font-bold md:text-4xl">
                <span>Turbo</span>
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Detect
                </span>{" "}
                <span className="text-orange-400">AI</span>
              </h1>
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-medium md:mb-12 md:text-sm"
          >
            <span className="h-2 w-2 rounded-full bg-orange-400" />
            Secure Password Reset
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="mb-4 text-3xl font-bold leading-tight md:mb-6 md:text-5xl"
          >
            Set a New <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Strong Password
            </span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="mb-10 max-w-md text-sm leading-7 text-gray-300 md:mb-14 md:text-lg md:leading-8"
          >
            Create a strong and unique password to secure your account.
          </motion.p>

          <div className="space-y-6 md:space-y-8">
            {[
              {
                icon: <LockKeyhole size={28} />,
                title: "Stronger Security",
                desc: "Use a strong password to keep your account safe.",
                style: "border-blue-500/30 bg-blue-500/10 text-blue-400",
              },
              {
                icon: <ShieldCheck size={28} />,
                title: "Protected Data",
                desc: "Your data is encrypted and always protected.",
                style: "border-purple-500/30 bg-purple-500/10 text-purple-400",
              },
              {
                icon: <Zap size={28} />,
                title: "Seamless Access",
                desc: "Reset and regain access to your account in seconds.",
                style: "border-orange-500/30 bg-orange-500/10 text-orange-400",
              },
            ].map(({ icon, title, desc, style }) => (
              <motion.div
                key={title}
                variants={itemVariants}
                className="flex gap-4 md:gap-5"
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border md:h-16 md:w-16 ${style}`}
                >
                  {icon}
                </div>

                <div>
                  <h3 className="mb-1 text-base font-semibold md:text-lg">
                    {title}
                  </h3>

                  <p className="max-w-sm text-xs leading-6 text-gray-400 md:text-sm md:leading-7">
                    {desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="flex items-center justify-center bg-transparent p-4 md:p-10 lg:p-12"
        >
          <div className="relative w-full max-w-[760px] overflow-hidden rounded-2xl border border-white/10 bg-black/35 p-6 shadow-[0_0_80px_rgba(168,85,247,0.15)] backdrop-blur-2xl md:rounded-[34px] md:p-12">
            <div className="absolute left-[-100px] top-[-100px] h-[250px] w-[250px] rounded-full bg-blue-500/10 blur-[120px]" />
            <div className="absolute bottom-[-120px] right-[-120px] h-[250px] w-[250px] rounded-full bg-pink-500/10 blur-[120px]" />

            <div className="relative z-10">
              <motion.div variants={itemVariants}>
                <Link
                  href="/forgot-password"
                  className="mb-8 inline-flex items-center gap-3 rounded-lg bg-white/[0.04] px-3 py-2 text-sm text-gray-300 transition-all hover:bg-white/[0.08] hover:text-white"
                >
                  <ArrowLeft size={17} />
                  Back to Verify Code
                </Link>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="mb-8 flex items-center gap-6"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-purple-500/40 bg-purple-500/10 shadow-[0_0_35px_rgba(168,85,247,0.25)]">
                  <LockKeyhole className="text-purple-300" size={34} />
                </div>

                <div>
                  <h2 className="mb-2 text-3xl font-bold md:text-4xl">
                    Reset Your Password
                  </h2>
                  <p className="max-w-md text-sm leading-7 text-gray-400 md:text-lg">
                    Almost done! Create your new password and secure your
                    account.
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="mb-10 flex items-center justify-center"
              >
                <div className="flex w-full max-w-[520px] items-center">
                  <div className="flex flex-col items-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-purple-500 bg-purple-500/20 text-xl font-bold text-white shadow-[0_0_25px_rgba(168,85,247,0.8)]">
                      1
                    </div>
                    <p className="mt-3 text-sm font-medium text-gray-300">
                      Verify Code
                    </p>
                  </div>

                  <div className="mb-8 h-[3px] flex-1 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />

                  <div className="flex flex-col items-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-purple-500 bg-blue-500/20 text-xl font-bold text-white shadow-[0_0_25px_rgba(168,85,247,0.8)]">
                      2
                    </div>
                    <p className="mt-3 text-sm font-medium text-white">
                      Reset Password
                    </p>
                  </div>
                </div>
              </motion.div>

              {errorMessage && (
                <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {errorMessage}
                </div>
              )}

              <motion.form
                onSubmit={handleResetPassword}
                variants={containerVariants}
                className="space-y-5"
              >
                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    New Password
                  </label>

                  <div
                    className={`flex h-14 items-center gap-3 rounded-xl border bg-white/[0.03] px-4 transition-all duration-300 md:h-16 ${
                      password && !isStrongPassword
                        ? "border-red-500/60"
                        : password && isStrongPassword
                        ? "border-green-500/60"
                        : "border-white/10 focus-within:border-purple-400"
                    }`}
                  >
                    <Lock className="shrink-0 text-gray-400" size={21} />

                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your new password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMessage("");
                      }}
                      className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="shrink-0 text-gray-300 transition-colors hover:text-white"
                    >
                      {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
                    </button>
                  </div>

                  {password.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4"
                    >
                      <p className="mb-3 text-sm text-gray-300">
                        Password must contain:
                      </p>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <PasswordRule
                          ok={passwordRules.length}
                          text="Minimum 8 characters"
                        />
                        <PasswordRule
                          ok={passwordRules.number}
                          text="One number"
                        />
                        <PasswordRule
                          ok={passwordRules.uppercase}
                          text="One uppercase letter"
                        />
                        <PasswordRule
                          ok={passwordRules.special}
                          text="One special character"
                        />
                        <PasswordRule
                          ok={passwordRules.lowercase}
                          text="One lowercase letter"
                        />
                      </div>
                    </motion.div>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    Confirm New Password
                  </label>

                  <div
                    className={`flex h-14 items-center gap-3 rounded-xl border bg-white/[0.03] px-4 transition-all duration-300 md:h-16 ${
                      confirmPassword && !passwordMatch
                        ? "border-red-500/60"
                        : confirmPassword && passwordMatch
                        ? "border-green-500/60"
                        : "border-white/10 focus-within:border-purple-400"
                    }`}
                  >
                    <Lock className="shrink-0 text-gray-400" size={21} />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setErrorMessage("");
                      }}
                      className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="shrink-0 text-gray-300 transition-colors hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={21} />
                      ) : (
                        <Eye size={21} />
                      )}
                    </button>
                  </div>

                  {confirmPassword && !passwordMatch && (
                    <p className="mt-2 text-xs text-red-400 md:text-sm">
                      Password does not match.
                    </p>
                  )}
                </motion.div>

                <motion.button
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={loading || !isStrongPassword || !passwordMatch}
                  className="h-12 w-full rounded-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-base font-semibold transition-all duration-300 hover:shadow-[0_0_70px_rgba(168,85,247,0.65)] disabled:cursor-not-allowed disabled:opacity-50 md:h-16 md:text-lg"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Lock size={18} />
                    {loading ? "Resetting..." : "Reset Password"}
                  </span>
                </motion.button>

                <motion.p
                  variants={itemVariants}
                  className="flex items-center justify-center gap-2 text-center text-xs text-gray-400 md:text-sm"
                >
                  <ShieldCheck size={16} />
                  Your new password will be encrypted and secure
                </motion.p>
              </motion.form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function PasswordRule({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      className={`flex items-center gap-2 text-sm transition-all duration-300 ${
        ok ? "text-green-400" : "text-gray-400"
      }`}
    >
      {ok ? <CheckCircle2 size={17} /> : <Circle size={17} />}
      <span>{text}</span>
    </div>
  );
}