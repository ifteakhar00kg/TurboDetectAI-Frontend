"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Video, Mic, ScanFace, ArrowRight, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: Video,
    title: "Video Deepfake Detection",
    description:
      "Analyze video content frame-by-frame using advanced neural networks to detect synthetic media manipulation.",
    color: "blue",
  },
  {
    icon: Mic,
    title: "AI Voice Detection",
    description:
      "Identify AI-generated voice clones and synthetic audio with our state-of-the-art acoustic analysis.",
    color: "purple",
  },
  {
    icon: ScanFace,
    title: "Face Manipulation Scanner",
    description:
      "Detect face swaps, morphing, and other facial manipulation techniques with pixel-level precision.",
    color: "orange",
  },
];

const colorStyles = {
  blue: {
    glow: "shadow-[0_0_30px_rgba(59,130,246,0.5)]",
    border: "border-b-blue-500",
    iconBg: "bg-blue-500/20",
    iconText: "text-blue-400",
    hoverGlow: "group-hover:shadow-[0_0_50px_rgba(59,130,246,0.6)]",
  },
  purple: {
    glow: "shadow-[0_0_30px_rgba(168,85,247,0.5)]",
    border: "border-b-purple-500",
    iconBg: "bg-purple-500/20",
    iconText: "text-purple-400",
    hoverGlow: "group-hover:shadow-[0_0_50px_rgba(168,85,247,0.6)]",
  },
  orange: {
    glow: "shadow-[0_0_30px_rgba(249,115,22,0.5)]",
    border: "border-b-orange-500",
    iconBg: "bg-orange-500/20",
    iconText: "text-orange-400",
    hoverGlow: "group-hover:shadow-[0_0_50px_rgba(249,115,22,0.6)]",
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

export function HeroSection() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-black to-purple-900/20" />
      <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/5 blur-3xl" />

      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between border-b border-white/10 px-6 py-5 backdrop-blur-xl lg:px-10">
        <Link href="/" className="flex items-center gap-4">
<img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />
          <h1 className="text-2xl font-bold md:text-3xl">
            <span className="text-white">Turbo</span>
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Detect
            </span>{" "}
            <span className="text-orange-400">AI</span>
          </h1>
        </Link>

        <div className="flex items-center gap-3 md:gap-4">
          <Link
            href="/signin"
            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-purple-400/60 hover:bg-white/10"
          >
            Sign In
          </Link>

          <Link href="/signup">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative overflow-hidden rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-5 py-3 font-semibold text-white transition-all duration-300 hover:shadow-[0_0_40px_rgba(99,102,241,0.5)] md:px-6"
            >
              <span className="relative z-10 flex items-center gap-2">
                Sign Up
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 transition-opacity group-hover:opacity-100" />
            </motion.div>
          </Link>
        </div>
      </nav>

      <div className="relative z-10 container mx-auto px-4 pb-20 pt-20 lg:pb-32 lg:pt-28">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-16 text-center lg:mb-24"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-400 backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
              AI-Powered Protection
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mb-6 text-balance text-4xl font-bold tracking-tight text-white md:text-5xl lg:text-7xl"
          >
            Detect Deepfakes
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Before They Spread
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto mb-10 max-w-2xl text-pretty text-lg text-gray-400 md:text-xl"
          >
            Upload videos, images, or audio and let AI analyze authenticity with
            confidence score.
          </motion.p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        >
          {features.map((feature, index) => {
            const styles = colorStyles[feature.color as keyof typeof colorStyles];
            const Icon = feature.icon;

            return (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className={`group relative rounded-3xl border border-b-4 border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-500 lg:p-8 ${styles.border} ${styles.glow} ${styles.hoverGlow}`}
              >
                <div
                  className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${styles.iconBg}`}
                >
                  <Icon className={`h-7 w-7 ${styles.iconText}`} />
                </div>

                <h3 className="mb-3 text-xl font-semibold text-white">
                  {feature.title}
                </h3>

                <p className="mb-6 leading-relaxed text-gray-400">
                  {feature.description}
                </p>

                <a
                  href="#"
                  className={`inline-flex items-center gap-2 font-medium transition-all duration-300 hover:gap-3 ${styles.iconText}`}
                >
                  Learn more
                  <ArrowRight className="h-4 w-4" />
                </a>

                <div
                  className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 50% 100%, ${
                      feature.color === "blue"
                        ? "rgba(59,130,246,0.1)"
                        : feature.color === "purple"
                        ? "rgba(168,85,247,0.1)"
                        : "rgba(249,115,22,0.1)"
                    } 0%, transparent 70%)`,
                  }}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}