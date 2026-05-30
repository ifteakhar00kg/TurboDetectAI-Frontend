"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  ArrowLeft,
  Info,
  LockKeyhole,
  Mail,
  Send,
  ShieldCheck,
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

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const canSendCode = isValidEmail && !sendingCode && countdown === 0;
  const canVerify = codeSent && code.trim().length >= 6 && !verifying;

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [countdown]);

  const getErrorText = (error: any) => {
    const data = error.response?.data;

    if (typeof data === "string") return data;
    if (data?.message) return data.message;
    if (data) return JSON.stringify(data);

    return "Something went wrong";
  };

  const handleSendCode = async () => {
    if (!canSendCode) return;

    try {
      setErrorMessage("");
      setSendingCode(true);

      await api.post("/api/auth/forgot-password", {
        email,
      });

      setCodeSent(true);
      setCountdown(60);
    } catch (error: any) {
      console.log("Forgot password error:", error.response?.data);
      setErrorMessage(getErrorText(error));
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canVerify) return;

    try {
      setErrorMessage("");
      setVerifying(true);

      await api.post("/api/auth/verify-reset-code", {
        email,
        code,
      });

      sessionStorage.setItem("resetEmail", email);
      sessionStorage.setItem("resetCode", code);
      sessionStorage.setItem("resetVerified", "true");

      router.replace("/reset-password");
    } catch (error: any) {
      console.log("Verify reset code error:", error.response?.data);
      setErrorMessage(getErrorText(error));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#03050d] px-4 py-8 text-white sm:px-6 md:py-10">
      <div className="absolute left-[-120px] top-[-120px] h-[520px] w-[520px] rounded-full bg-blue-600/20 blur-[150px]" />
      <div className="absolute bottom-[-120px] right-[-120px] h-[520px] w-[520px] rounded-full bg-purple-600/25 blur-[150px]" />

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-[1500px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_0_70px_rgba(168,85,247,0.18)] backdrop-blur-xl md:grid-cols-2 md:rounded-[34px]">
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
            Secure Account Recovery
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="mb-4 text-3xl font-bold leading-tight md:mb-6 md:text-5xl"
          >
            Recover Access <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Safely & Quickly
            </span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="mb-10 max-w-md text-sm leading-7 text-gray-300 md:mb-14 md:text-lg md:leading-8"
          >
            Enter your registered email address. We&apos;ll send a secure
            verification code to confirm your identity.
          </motion.p>

          <div className="space-y-6 md:space-y-8">
            {[
              {
                icon: "📧",
                title: "Email Verification",
                desc: "Receive a 6-digit recovery code on your email.",
                style: "border-blue-500/30 bg-blue-500/10",
              },
              {
                icon: "🛡️",
                title: "Secure Code Check",
                desc: "Verify your identity before resetting password.",
                style: "border-purple-500/30 bg-purple-500/10",
              },
              {
                icon: "⚡",
                title: "Fast Recovery",
                desc: "Get back into your account within a few moments.",
                style: "border-orange-500/30 bg-orange-500/10",
              },
            ].map(({ icon, title, desc, style }) => (
              <motion.div
                key={title}
                variants={itemVariants}
                className="flex gap-4 md:gap-5"
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-xl md:h-16 md:w-16 md:text-2xl ${style}`}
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
          <div className="relative w-full max-w-[720px] overflow-hidden rounded-2xl border border-white/10 bg-black/35 p-6 shadow-[0_0_80px_rgba(168,85,247,0.15)] backdrop-blur-2xl md:rounded-[34px] md:p-12">
            <div className="relative z-10">
              <motion.div variants={itemVariants}>
                <Link
                  href="/signin"
                  className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-blue-400"
                >
                  <ArrowLeft size={16} />
                  Back to Sign In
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
                    Forgot Password?
                  </h2>
                  <p className="max-w-md text-sm leading-7 text-gray-400 md:text-lg">
                    No worries. Enter your email and verify the code to reset
                    your password securely.
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="mb-10 flex items-center justify-center"
              >
                <div className="flex w-full max-w-[520px] items-center">
                  <div className="flex flex-col items-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-purple-500 bg-blue-500/20 text-xl font-bold shadow-[0_0_25px_rgba(168,85,247,0.8)]">
                      1
                    </div>
                    <p className="mt-3 text-sm font-medium text-white">
                      Enter Email
                    </p>
                  </div>

                  <div className="mx-4 h-[3px] flex-1 bg-white/20" />

                  <div className="flex flex-col items-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white/20 bg-white/5 text-xl font-bold text-gray-400">
                      2
                    </div>
                    <p className="mt-3 text-sm font-medium text-gray-400">
                      Password Reset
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
                onSubmit={handleVerifyCode}
                variants={containerVariants}
                className="space-y-5"
              >
                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    Email Address
                  </label>

                  <div
                    className={`flex h-16 items-center gap-3 rounded-xl border bg-white/[0.03] px-4 transition-all duration-300 focus-within:bg-white/[0.05] ${
                      email && !isValidEmail
                        ? "border-red-500/60"
                        : email && isValidEmail
                        ? "border-green-500/60"
                        : "border-white/10 focus-within:border-purple-400"
                    }`}
                  >
                    <Mail className="shrink-0 text-gray-400" size={22} />

                    <input
                      type="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMessage("");
                      }}
                      className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-gray-500"
                      required
                    />

                    <button
                      type="button"
                      onClick={handleSendCode}
                      disabled={!canSendCode}
                      className="shrink-0 rounded-lg bg-gradient-to-r from-blue-500 to-pink-500 px-5 py-3 text-sm font-semibold transition-all duration-300 hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span className="flex items-center gap-2">
                        <Send size={16} />
                        {sendingCode
                          ? "Sending..."
                          : countdown > 0
                          ? `Resend in ${countdown}s`
                          : codeSent
                          ? "Resend"
                          : "Send Code"}
                      </span>
                    </button>
                  </div>

                  <p className="mt-2 text-sm text-gray-500">
                    We&apos;ll send a 6-digit verification code to your email
                  </p>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    Verification Code
                  </label>

                  <div className="flex h-16 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 transition-all duration-300 focus-within:border-purple-400 focus-within:bg-white/[0.05]">
<img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />
                    <input
                      type="text"
                      placeholder="Enter the 6-digit code"
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setErrorMessage("");
                      }}
                      className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-gray-500"
                    />

                    <div className="hidden shrink-0 items-center gap-2 text-sm text-gray-400 md:flex">
                      <Info size={16} />
                      Code sent to your email
                    </div>
                  </div>
                </motion.div>

                <motion.button
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={!canVerify}
                  className="h-16 w-full rounded-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-lg font-semibold transition-all duration-300 hover:shadow-[0_0_70px_rgba(168,85,247,0.65)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {verifying ? "Verifying..." : "Verify Code"}
                </motion.button>
              </motion.form>

              <motion.p
                variants={itemVariants}
                className="mt-6 text-center text-sm text-gray-400"
              >
                Remember your password?{" "}
                <Link href="/signin" className="text-blue-400 hover:text-blue-300">
                  Sign In
                </Link>
              </motion.p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}