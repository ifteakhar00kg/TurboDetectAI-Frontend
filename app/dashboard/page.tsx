"use client";

import { motion } from "framer-motion";
import { ArrowRight, Mic, ScanFace, ShieldCheck, Video } from "lucide-react";
import ProfileDropdown from "../../components/dashboard/ProfileDropdown";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import api from "@/lib/api";

const colorStyles = {
  blue: {
    glow: "shadow-[0_0_30px_rgba(59,130,246,0.45)]",
    border: "border-b-blue-500",
    iconBg: "bg-blue-500/20",
    iconText: "text-blue-400",
    hoverGlow: "group-hover:shadow-[0_0_45px_rgba(59,130,246,0.55)]",
  },
  purple: {
    glow: "shadow-[0_0_30px_rgba(168,85,247,0.45)]",
    border: "border-b-purple-500",
    iconBg: "bg-purple-500/20",
    iconText: "text-purple-400",
    hoverGlow: "group-hover:shadow-[0_0_45px_rgba(168,85,247,0.55)]",
  },
  orange: {
    glow: "shadow-[0_0_30px_rgba(249,115,22,0.45)]",
    border: "border-b-orange-500",
    iconBg: "bg-orange-500/20",
    iconText: "text-orange-400",
    hoverGlow: "group-hover:shadow-[0_0_45px_rgba(249,115,22,0.55)]",
  },
};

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

type Profile = {
  id: number;
  fullName: string;
  email: string;
  profileImageUrl: string | null;
};

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // ১. Hydration Error সমাধানের জন্য নতুন স্টেট
  const [isMounted, setIsMounted] = useState(false);

  const modules = [
    {
      icon: Video,
      title: t("videoDetection", "Video Deepfake Detection"),
      color: "blue",
    },
    {
      icon: Mic,
      title: t("voiceDetection", "AI Voice Detection"),
      color: "purple",
    },
    {
      icon: ScanFace,
      title: t("faceScanner", "Face Manipulation Scanner"),
      color: "orange",
    },
  ];

  // ২. কম্পোনেন্ট ব্রাউজারে মাউন্ট হওয়ার পর স্টেট true করা হলো
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/signin");
          return;
        }

        const response = await api.get("/api/profile");
        setProfile(response.data);
      } catch (error) {
        console.log(error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        router.push("/signin");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleRefresh = () => {
    window.location.reload();
  };

  // ৩. মাউন্ট হওয়ার আগে কিছুই রেন্ডার হবে না (সার্ভার ও ব্রাউজারের অমিল রোধ)
  if (!isMounted) {
    return null; 
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="flex min-h-screen items-center justify-center bg-black text-white"
      >
        {t("loadingDashboard", "Loading Dashboard...")}
      </motion.div>
    );
  }

  return (
    <motion.main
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
      className="relative min-h-screen overflow-hidden bg-black text-white"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-black to-purple-900/20" />
      <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10"
      >
        <motion.nav
          variants={itemVariants}
          className="relative z-20 grid grid-cols-3 items-center border-b border-white/10 px-6 py-5 backdrop-blur-xl md:px-10"
        >
          <button
            onClick={handleRefresh}
            className="flex items-center gap-4 text-left"
          >
<img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />
            <h1 className="text-2xl font-bold md:text-3xl">
              <span className="text-white">Turbo</span>
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Detect
              </span>{" "}
              <span className="text-orange-400">AI</span>
            </h1>
          </button>

          <motion.div
            variants={itemVariants}
            className="hidden items-center justify-self-center gap-2 rounded-full border border-green-400/20 bg-green-500/10 px-5 py-2 text-green-400 lg:flex"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
            {t("aiEngineActive", "AI Engine Active")}
          </motion.div>

          <div className="justify-self-end">
            <ProfileDropdown />
          </div>
        </motion.nav>

        <motion.section
          variants={containerVariants}
          className="relative z-10 px-6 pt-16 md:px-10"
        >
          <motion.p
            variants={itemVariants}
            className="text-xl text-purple-300 md:text-2xl"
          >
            {t("welcomeBack", "Welcome back")} 👋
          </motion.p>

          <motion.h2
            variants={itemVariants}
            className="mt-4 max-w-5xl text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl"
          >
            {profile?.fullName || t("user", "User")}
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="mt-5 max-w-2xl text-base text-gray-400 md:text-lg"
          >
            {t("chooseModuleDesc", "Choose a detection module to start analyzing your media.")}
          </motion.p>
        </motion.section>

        <motion.section
          variants={containerVariants}
          className="relative z-10 mt-14 grid grid-cols-1 gap-6 px-6 pb-20 md:grid-cols-2 md:px-10 lg:grid-cols-3 lg:gap-8"
        >
          {modules.map((module, index) => {
            const styles = colorStyles[module.color as keyof typeof colorStyles];
            const Icon = module.icon;

            return (
              <motion.div
                key={index}
                variants={itemVariants}
                onClick={() => {
                  if (module.title === t("videoDetection", "Video Deepfake Detection")) {
                    router.push("/video-deepfake");
                  }
                }}
                whileHover={{
                  y: -8,
                  scale: 1.02,
                  transition: { duration: 0.25 },
                }}
                whileTap={{ scale: 0.96 }}
                className={`group relative flex h-[260px] cursor-pointer flex-col justify-between rounded-3xl border border-white/10 border-b-4 bg-white/5 p-5 backdrop-blur-xl transition-all duration-500 lg:p-6 ${styles.border} ${styles.glow} ${styles.hoverGlow}`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${styles.iconBg}`}
                >
                  <Icon className={`h-6 w-6 ${styles.iconText}`} />
                </div>

                <h3 className="max-w-[240px] text-[22px] font-semibold leading-tight text-white">
                  {module.title}
                </h3>

                <div
                  className={`inline-flex items-center gap-2 text-sm font-medium transition-all duration-300 group-hover:gap-3 ${styles.iconText}`}
                >
                  {t("openScanner", "Open Scanner")}
                  <ArrowRight className="h-4 w-4" />
                </div>
              </motion.div>
            );
          })}
        </motion.section>
      </motion.div>
    </motion.main>
  );
}