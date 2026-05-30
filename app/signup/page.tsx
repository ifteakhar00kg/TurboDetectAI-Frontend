"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  User,
  CheckCircle2,
  Circle,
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
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export default function SignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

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

  const canSendCode =
    fullName.trim().length > 0 &&
    isValidEmail &&
    isStrongPassword &&
    passwordMatch &&
    !sendingCode &&
    countdown === 0;

  const canVerify = codeSent && code.trim().length > 0 && !verifying;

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

      await api.post("/api/auth/register", {
        fullName,
        email,
        password,
      });

      setCodeSent(true);
      setCountdown(60);
    } catch (error: any) {
      console.log("Register error:", error.response?.data);
      setErrorMessage(getErrorText(error));
    } finally {
      setSendingCode(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canVerify) return;

    try {
      setErrorMessage("");
      setVerifying(true);

      await api.post("/api/auth/verify-email", {
        email,
        code,
      });

      router.push("/signin");
    } catch (error: any) {
      console.log("Verify error:", error.response?.data);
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
<img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />              <h1 className="text-2xl font-bold md:text-4xl">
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
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-medium md:mb-12 md:text-sm"
          >
            <span className="h-2 w-2 rounded-full bg-orange-400" />
            AI-Powered Protection
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="mb-4 text-3xl font-bold leading-tight md:mb-6 md:text-5xl"
          >
            Detect Deepfakes <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Before They Spread
            </span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="mb-10 max-w-md text-sm leading-7 text-gray-300 md:mb-14 md:text-lg md:leading-8"
          >
            Upload videos, images, or audio and let our AI analyze authenticity
            with confidence score.
          </motion.p>

          <div className="space-y-6 md:space-y-8">
            {[
              {
                icon: "🛡️",
                title: "AI-Powered Detection",
                desc: "Advanced AI models analyze content for deepfake patterns.",
                style: "border-blue-500/30 bg-blue-500/10",
              },
              {
                icon: "🔒",
                title: "Privacy First",
                desc: "Your data is encrypted and never shared with anyone.",
                style: "border-purple-500/30 bg-purple-500/10",
              },
              {
                icon: "📊",
                title: "Detailed Reports",
                desc: "Get authenticity scores and detailed analysis reports.",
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
          <div className="relative w-full max-w-[600px] overflow-hidden rounded-2xl border border-white/10 bg-black/35 p-6 shadow-[0_0_80px_rgba(168,85,247,0.15)] backdrop-blur-2xl md:max-w-[760px] md:rounded-[34px] md:p-8 lg:p-12">
            <div className="relative z-10">
              <motion.h2
                variants={itemVariants}
                className="mb-2 text-2xl font-bold md:mb-3 md:text-4xl"
              >
                Create Your Account
              </motion.h2>

              <motion.p
                variants={itemVariants}
                className="mb-6 text-sm leading-7 text-gray-400 md:mb-8 md:text-lg md:leading-8"
              >
                Join TurboDetect AI and start detecting deepfakes with
                confidence.
              </motion.p>

              {errorMessage && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {errorMessage}
                </div>
              )}

              <motion.form
                onSubmit={handleSignup}
                variants={containerVariants}
                className="space-y-4 md:space-y-5"
              >
                <InputBox
                  label="Full Name"
                  icon={<User size={20} />}
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={setFullName}
                />

                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    Email Address
                  </label>

                  <div
                    className={`flex h-14 items-center gap-3 rounded-xl border bg-white/[0.03] px-4 transition-all duration-300 focus-within:bg-white/[0.05] md:h-16 ${
                      email && !isValidEmail
                        ? "border-red-500/60"
                        : email && isValidEmail
                        ? "border-green-500/60"
                        : "border-white/10 focus-within:border-purple-400"
                    }`}
                  >
                    <Mail className="shrink-0 text-gray-400" size={20} />

                    <input
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMessage("");
                      }}
                      className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
                      required
                    />

                    <button
                      type="button"
                      onClick={handleSendCode}
                      disabled={!canSendCode}
                      className="shrink-0 rounded-lg bg-gradient-to-r from-blue-500 to-pink-500 px-3 py-2 text-xs font-semibold transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] disabled:cursor-not-allowed disabled:opacity-40 md:px-5 md:py-3 md:text-sm"
                    >
                      <span className="flex items-center gap-1 md:gap-2">
                        <Send size={14} />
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

                  <p className="mt-2 text-xs text-gray-500 md:text-sm">
                    We&apos;ll send a 6-digit code to your email
                  </p>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    Code Confirmation
                  </label>

                  <div className="flex h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 transition-all duration-300 focus-within:border-purple-400 focus-within:bg-white/[0.05] md:h-16">
                    <ShieldCheck className="shrink-0 text-gray-400" size={20} />

                    <input
                      type="text"
                      placeholder="Enter the 6-digit code"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
                    />

                    <div className="hidden shrink-0 items-center gap-2 text-xs text-gray-400 md:flex md:text-sm">
                      <Info size={16} />
                      Enter code sent to your email
                    </div>
                  </div>
                </motion.div>

                <PasswordInput
                  label="Password"
                  password={password}
                  setPassword={setPassword}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  isStrongPassword={isStrongPassword}
                  passwordRules={passwordRules}
                />

                <motion.div variants={itemVariants}>
                  <label className="mb-2 block text-sm font-semibold">
                    Confirm Password
                  </label>

                  <div
                    className={`flex h-14 items-center gap-3 rounded-xl border bg-white/[0.03] px-4 transition-all duration-300 md:h-16 ${
                      confirmPassword && !passwordMatch
                        ? "border-red-500/70"
                        : confirmPassword && passwordMatch
                        ? "border-green-500/60"
                        : "border-white/10 focus-within:border-purple-400"
                    }`}
                  >
                    <Lock className="shrink-0 text-gray-400" size={20} />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="shrink-0 text-gray-300 hover:text-gray-100"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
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
                  disabled={!canVerify}
                  className="h-12 w-full rounded-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-base font-semibold transition-all duration-300 hover:shadow-[0_0_70px_rgba(168,85,247,0.65)] disabled:cursor-not-allowed disabled:opacity-50 md:h-16 md:text-lg"
                >
                  {verifying ? "Verifying..." : "Verify & Sign Up →"}
                </motion.button>
              </motion.form>

              <motion.p
                variants={itemVariants}
                className="mt-4 text-center text-xs text-gray-400 md:mt-6 md:text-sm"
              >
                Already have an account?{" "}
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

function InputBox({
  label,
  icon,
  type,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  icon: ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <motion.div variants={itemVariants}>
      <label className="mb-2 block text-sm font-semibold">{label}</label>

      <div className="flex h-14 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 transition-all duration-300 focus-within:border-purple-400 focus-within:bg-white/[0.05] md:h-16">
        <span className="shrink-0 text-gray-400">{icon}</span>

        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
          required
        />
      </div>
    </motion.div>
  );
}

function PasswordInput({
  label,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  isStrongPassword,
  passwordRules,
}: any) {
  return (
    <motion.div variants={itemVariants}>
      <label className="mb-2 block text-sm font-semibold">{label}</label>

      <div
        className={`flex h-14 items-center gap-3 rounded-xl border bg-white/[0.03] px-4 transition-all duration-300 md:h-16 ${
          password && !isStrongPassword
            ? "border-red-500/60"
            : password && isStrongPassword
            ? "border-green-500/60"
            : "border-white/10 focus-within:border-purple-400"
        }`}
      >
        <Lock className="shrink-0 text-gray-400" size={20} />

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Create a strong password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 md:text-base"
          required
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="shrink-0 text-gray-300 hover:text-gray-100"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {password.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-3"
        >
          <p className="mb-2 text-xs font-semibold text-gray-300">
            Password must contain:
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <PasswordRule ok={passwordRules.length} text="Minimum 8 characters" />
            <PasswordRule ok={passwordRules.uppercase} text="One uppercase letter" />
            <PasswordRule ok={passwordRules.lowercase} text="One lowercase letter" />
            <PasswordRule ok={passwordRules.number} text="One number" />
            <PasswordRule ok={passwordRules.special} text="One special character" />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function PasswordRule({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
        ok ? "bg-green-500/10 text-green-400" : "bg-white/[0.03] text-gray-500"
      }`}
    >
      {ok ? <CheckCircle2 size={15} /> : <Circle size={15} />}
      <span>{text}</span>
    </div>
  );
}