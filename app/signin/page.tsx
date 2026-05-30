"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut" as const,
    },
  },
};

export default function SigninPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));

      document.cookie = `token=${response.data.token}; path=/; max-age=86400`;

      router.push("/dashboard");
    } catch (error: any) {
      console.log(error);
      alert(error.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#03050d] px-6 py-10 text-white">
      <div className="absolute left-[-100px] top-[-100px] h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[140px]" />

      <div className="absolute bottom-[-100px] right-[-100px] h-[500px] w-[500px] rounded-full bg-purple-600/20 blur-[140px]" />

      <motion.div
        initial={{
          opacity: 0,
          y: 40,
          scale: 0.96,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.8,
          ease: "easeOut",
        }}
        className="relative z-10 grid w-full max-w-7xl overflow-hidden rounded-[30px] border border-white/10 bg-white/5 shadow-[0_0_70px_rgba(99,102,241,0.18)] backdrop-blur-xl lg:grid-cols-2"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="hidden border-r border-white/10 bg-gradient-to-b from-blue-950/30 to-purple-950/20 p-14 lg:block"
        >
          <motion.div
            variants={itemVariants}
            className="mb-20 flex cursor-pointer items-center gap-4"
            onClick={() => router.push("/")}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/40 text-2xl shadow-[0_0_30px_rgba(59,130,246,0.4)]">
              <img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                Turbo
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Detect
                </span>{" "}
                <span className="text-orange-400">AI</span>
              </h1>

              <p className="text-gray-400">AI-Powered Protection</p>
            </div>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="mb-6 text-5xl font-bold leading-tight"
          >
            Detect Deepfakes <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Before They Spread
            </span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="mb-14 max-w-md text-lg leading-8 text-gray-300"
          >
            Sign in to your account and continue detecting deepfakes with
            confidence.
          </motion.p>

          <motion.div variants={itemVariants} className="mb-14 flex justify-center">
            <div className="flex h-64 w-64 items-center justify-center rounded-full border border-purple-500/30 bg-gradient-to-br from-blue-500/10 to-purple-500/10 shadow-[0_0_80px_rgba(99,102,241,0.45)]">
              <div className="text-8xl">🔐</div>
            </div>
          </motion.div>

          <motion.div variants={containerVariants} className="space-y-5">
            {[
              {
                icon: "🧠",
                title: "AI-Powered Detection",
                desc: "Advanced AI models analyze content for deepfake patterns.",
                style: "bg-blue-500/10 border-blue-500/20",
              },
              {
                icon: "🔒",
                title: "Privacy First",
                desc: "Your data is encrypted and never shared with anyone.",
                style: "bg-purple-500/10 border-purple-500/20",
              },
              {
                icon: "📊",
                title: "Detailed Reports",
                desc: "Get authenticity scores and detailed analysis reports.",
                style: "bg-orange-500/10 border-orange-500/20",
              },
            ].map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="flex gap-5 rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-xl border text-2xl ${feature.style}`}
                >
                  {feature.icon}
                </div>

                <div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="text-sm leading-6 text-gray-400">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center bg-black/40 p-10 lg:p-20"
        >
          <div className="mx-auto w-full max-w-xl">
            <motion.div variants={itemVariants} className="mb-12 text-center">
              <h2 className="mb-4 text-5xl font-bold">Welcome Back 👋</h2>
              <p className="text-xl text-gray-400">Sign in to your account</p>
            </motion.div>

            <motion.form
              onSubmit={handleLogin}
              variants={containerVariants}
              className="space-y-7"
            >
              <motion.div variants={itemVariants}>
                <label className="mb-3 block font-medium">Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-16 w-full rounded-xl border border-white/10 bg-white/5 px-5 outline-none transition focus:border-blue-500"
                  required
                />
              </motion.div>

              <motion.div variants={itemVariants}>
                <label className="mb-3 block font-medium">Password</label>

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-16 w-full rounded-xl border border-white/10 bg-white/5 px-5 outline-none transition focus:border-purple-500"
                  required
                />
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="flex items-center justify-between text-sm"
              >
                <label className="flex items-center gap-3 text-gray-300">
                  <input type="checkbox" className="accent-purple-500" />
                  Remember me
                </label>

                <Link
                  href="/forgot-password"
                  className="text-purple-400 hover:text-purple-300"
                >
                  Forgot password?
                </Link>
              </motion.div>

              <motion.button
                variants={itemVariants}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                disabled={loading}
                className="group relative w-full cursor-pointer overflow-hidden rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-8 py-4 font-semibold text-white transition-all duration-300 hover:shadow-[0_0_45px_rgba(99,102,241,0.7)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In →"}
              </motion.button>
            </motion.form>

            <motion.p
              variants={itemVariants}
              className="mt-10 text-center text-gray-400"
            >
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="text-purple-400 hover:text-purple-300"
              >
                Sign up
              </Link>
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-12 flex items-center justify-center gap-3 text-gray-400"
            >
              <span className="text-purple-400">🛡️</span>
              <p>Secure login protected by 256-bit encryption</p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}