"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  Eye,
  History,
  Home,
  Info,
  Loader2,
  Lock,
  MoreVertical,
  Trash2,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Video,
  Waves,
  Zap,
  FileDown,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "../../components/dashboard/ProfileDropdown";
import api from "@/lib/api";
import jsPDF from "jspdf";
import { useTranslation } from "react-i18next";

type ScanMode = "quick" | "deep";
type HistoryFilter = "ALL" | "QUICK" | "DEEP";

type HistoryItem = {
  id: number;
  fileName: string;
  scanType: string;
  result: string;
  fakePercentage: number;
  confidence: string;
  scannedAt: string;
  detailed_analysis?: string;
};

const detects = [
  { icon: Eye, title: "Face Manipulation", desc: "Unnatural facial patterns" },
  {
    icon: Video,
    title: "Frame Inconsistencies",
    desc: "Temporal & visual glitches",
  },
  { icon: Sun, title: "Color & Lighting", desc: "Unnatural adjustments" },
  { icon: Waves, title: "Audio Mismatch", desc: "AV sync & voice analysis" },
];

const filterOptions: { value: HistoryFilter; label: string }[] = [
  { value: "ALL", label: "All Results" },
  { value: "QUICK", label: "Quick Scans" },
  { value: "DEEP", label: "Deep Scans" },
];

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

export default function VideoDeepfakeDetectionPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [mode, setMode] = useState<ScanMode>("quick");

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<HistoryItem | null>(null);

  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("ALL");
  const [filterOpen, setFilterOpen] = useState(false);
  const [openHistoryMenuId, setOpenHistoryMenuId] = useState<number | null>(null);
  const [deletingHistoryId, setDeletingHistoryId] = useState<number | null>(null);
  const filterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
      setOpenHistoryMenuId(null);
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get("/api/video-detection/history");
      setHistory(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/signin");
          return;
        }

        await api.get("/api/profile");
        await fetchHistory();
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

  const handleScan = async () => {
    try {
      if (!file) {
        alert(t("Please select a video file"));
        return;
      }

      setScanning(true);
      setResult(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("scanType", mode);

      const response = await api.post(`/api/video-detection/scan`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const backendData = response.data;
      
      const formattedResult: HistoryItem = {
        id: backendData.id || Date.now(), 
        fileName: backendData.fileName || file.name,
        scanType: backendData.scanType || mode.toUpperCase(),
        result: backendData.result, 
        fakePercentage: backendData.fakePercentage, 
        confidence: backendData.confidence || "HIGH", 
        scannedAt: backendData.scannedAt || new Date().toISOString(),
        detailed_analysis: backendData.detailed_analysis,
      };

      setResult(formattedResult);
      await fetchHistory(); 
    } catch (error) {
      console.log(error);
      alert(t("Scan failed. Ensure backend is running."));
    } finally {
      setScanning(false);
    }
  };

  // PDF Download Function
  const downloadPDF = () => {
    if (!result) return;

    const doc = new jsPDF();
    const margin = 20;
    let y = 20;

    doc.setFontSize(22);
    doc.setTextColor(147, 51, 234); 
    doc.text(t("TurboDetect AI - Analysis Report"), margin, y);
    y += 15;

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    
    const details = [
      `${t("File Name")}: ${result.fileName}`,
      `${t("Scan Type")}: ${t(result.scanType)}`,
      `${t("Verdict")}: ${t(result.result)}`,
      `${t("Fake Probability")}: ${result.fakePercentage}%`,
      `${t("Confidence")}: ${t(result.confidence)}`,
      `${t("Date")}: ${new Date(result.scannedAt).toLocaleString()}`,
    ];

    details.forEach((line) => {
      doc.text(line, margin, y);
      y += 10;
    });

    if (result.detailed_analysis) {
      y += 10;
      doc.setFontSize(16);
      doc.setTextColor(59, 130, 246); 
      doc.text(t("AI Detailed Analysis"), margin, y);
      y += 10;

      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50); 

      const splitText = doc.splitTextToSize(result.detailed_analysis, 170);
      
      for (let i = 0; i < splitText.length; i++) {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }
        doc.text(splitText[i], margin, y);
        y += 7;
      }
    }

    doc.save(`TurboDetect_${result.fileName.split('.')[0]}_Report.pdf`);
  };

  const handleDeleteHistory = async (id: number) => {
    const confirmDelete = window.confirm(t("Are you sure you want to delete this history?"));
    if (!confirmDelete) return;

    try {
      setDeletingHistoryId(id);
      await api.delete(`/api/video-detection/history/${id}`);

      setHistory((prev) => prev.filter((item) => item.id !== id));

      if (result?.id === id) {
        setResult(null);
      }

      setOpenHistoryMenuId(null);
    } catch (error) {
      console.log(error);
      alert(t("Failed to delete history"));
    } finally {
      setDeletingHistoryId(null);
    }
  };

  const filteredHistory =
    historyFilter === "ALL"
      ? history
      : history.filter((h) => h.scanType?.toUpperCase() === historyFilter);

  const currentFilterLabel = filterOptions.find((f) => f.value === historyFilter)?.label ?? "All Results";

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="flex min-h-screen items-center justify-center bg-black text-white"
      >
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </motion.div>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative min-h-screen overflow-hidden bg-black text-white"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-black to-purple-900/20" />
      <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
        <motion.nav
          variants={itemVariants}
          className="relative z-[100] grid grid-cols-3 items-center border-b border-white/10 px-6 py-5 backdrop-blur-xl md:px-10"
        >
          <button onClick={() => router.push("/dashboard")} className="flex items-center gap-4 text-left">
            <img src="/icon.png" alt="TurboDetect AI Logo" className="h-10 w-10 object-contain" />
            <h1 className="text-2xl font-bold md:text-3xl">
              <span className="text-white">Turbo</span>
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Detect</span>{" "}
              <span className="text-orange-400">AI</span>
            </h1>
          </button>
          <div />
          <div className="relative z-[120] justify-self-end">
            <ProfileDropdown />
          </div>
        </motion.nav>

        <motion.div variants={itemVariants} className="relative z-10 flex items-center gap-2 px-6 py-6 text-sm text-white/60 lg:px-10">
          <Home className="h-4 w-4" />
          <button onClick={() => router.push("/dashboard")} className="transition hover:text-white">{t("Dashboard")}</button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-white">{t("Video Deepfake Detection")}</span>
        </motion.div>

        <motion.section variants={containerVariants} className="relative z-10 grid gap-6 px-6 pb-10 lg:grid-cols-[1fr_400px] lg:px-10">
          <motion.div variants={itemVariants} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl lg:p-8">
            <motion.div variants={itemVariants} className="mb-8 flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 ring-1 ring-purple-500/30">
                <Video className="h-7 w-7 text-purple-400" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">{t("Video Deepfake Detection")}</h2>
                <p className="mt-1 text-sm text-white/60">{t("Upload a video and let our AI analyze it for potential deepfake manipulation.")}</p>
              </div>
            </motion.div>

            <motion.div variants={containerVariants} className="grid gap-5 md:grid-cols-2">
              <motion.div variants={itemVariants} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <CloudUpload className="h-5 w-5 text-purple-400" />
                  <h3 className="text-base font-semibold">{t("Upload Video")}</h3>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const droppedFile = e.dataTransfer.files?.[0];
                    if (droppedFile) {
                      if (droppedFile.type.startsWith("video/")) {
                        setFile(droppedFile);
                      } else {
                        alert(t("Only video files are allowed."));
                      }
                    }
                  }}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                    dragOver ? "border-purple-400 bg-purple-500/5" : "border-white/15 bg-white/[0.02]"
                  }`}
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity }}
                    className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 ring-1 ring-white/10"
                  >
                    <CloudUpload className="h-8 w-8 text-purple-300" />
                  </motion.div>
                  <p className="font-medium">{file ? file.name : t("Drag & drop your video here")}</p>
                  <p className="my-3 text-xs text-white/40">{t("or")}</p>
                  <motion.button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 py-2 text-sm font-medium text-purple-200 transition hover:bg-purple-500/20"
                  >
                    <Video className="h-4 w-4" />
                    {t("Browse Video")}
                  </motion.button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="video/mp4,video/quicktime,video/x-msvideo"
                    hidden
                    onChange={(e) => {
                      const selectedFile = e.target.files?.[0];
                      if (selectedFile) {
                        if (selectedFile.type.startsWith("video/")) {
                          setFile(selectedFile);
                        } else {
                          alert(t("Only video files are allowed."));
                          e.target.value = "";
                        }
                      } else {
                        setFile(null);
                      }
                    }}
                  />
                  <p className="mt-5 text-xs text-white/50">{t("Supported formats: MP4, MOV, AVI")}</p>
                  <p className="text-xs text-white/50">{t("Max file size: 100MB")}</p>
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Settings className="h-5 w-5 text-purple-400" />
                  <h3 className="text-base font-semibold">{t("Scan Options")}</h3>
                </div>

                <ScanOption
                  active={mode === "quick"}
                  onClick={() => setMode("quick")}
                  icon={<Zap className="h-5 w-5 text-blue-400" />}
                  title="Quick Scan"
                  desc="Get a fast result with confidence percentage only."
                  badge="Best for quick verification"
                  badgeClass="bg-blue-500/15 text-blue-300"
                />
                <div className="h-3" />
                <ScanOption
                  active={mode === "deep"}
                  onClick={() => setMode("deep")}
                  icon={<Search className="h-5 w-5 text-purple-400" />}
                  title="Deep Scan"
                  desc="Get detailed analysis with all detection insights."
                  badge="Best for in-depth analysis"
                  badgeClass="bg-purple-500/15 text-purple-300"
                />

                <motion.div variants={itemVariants} className="mt-4 flex gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs text-white/70">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <p>
                    <span className="text-blue-400">{t("Quick Scan")}</span> {t("provides result in seconds.")}<br />
                    <span className="text-purple-400">{t("Deep Scan")}</span> {t("may take longer but gives detailed insights.")}
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.button
              variants={itemVariants}
              onClick={handleScan}
              disabled={scanning}
              whileHover={{ scale: scanning ? 1 : 1.05 }}
              whileTap={{ scale: scanning ? 1 : 0.96 }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-500 to-blue-600 py-4 text-base font-semibold shadow-[0_0_40px_rgba(59,130,246,0.35)] transition hover:shadow-[0_0_60px_rgba(59,130,246,0.55)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {scanning ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  {mode === "quick" ? t("Scanning Fast...") : t("Analyzing via AI (Takes time)...")}
                </>
              ) : (
                <>
                  <ShieldCheck className="h-5 w-5" />
                  {t("Start Scanning")}
                </>
              )}
            </motion.button>

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 35 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-semibold text-white">{t("Detection Result")}</h3>
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          result.result === "FAKE" ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {t(result.result)}
                      </span>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={downloadPDF}
                      className="flex items-center gap-2 rounded-xl bg-purple-500/20 px-4 py-2 text-sm font-semibold text-purple-300 transition hover:bg-purple-500/30"
                    >
                      <FileDown className="h-4 w-4" />
                      {t("Download PDF")}
                    </motion.button>
                  </div>

                  <div className="space-y-3 text-sm text-white/70 mt-4">
                    <div className="flex justify-between">
                      <span>{t("File Name")}</span>
                      <span className="max-w-[220px] truncate font-semibold text-white">{result.fileName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("Fake Probability")}</span>
                      <span className="font-semibold text-white">{result.fakePercentage}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("Confidence")}</span>
                      <span className="font-semibold text-white">{t(result.confidence)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("Scan Type")}</span>
                      <span className="font-semibold text-white">{t(result.scanType)}</span>
                    </div>
                  </div>

                  {result.detailed_analysis && (
                    <div className="mt-5 pt-5 border-t border-white/10">
                      <h4 className="flex items-center gap-2 font-semibold text-purple-400 mb-3">
                        <Search className="w-4 h-4" /> {t("AI Detailed Analysis")}
                      </h4>
                      <div className="bg-black/50 p-4 rounded-xl border border-white/5 text-sm text-white/80 whitespace-pre-wrap max-h-72 overflow-y-auto">
                        {result.detailed_analysis}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div variants={itemVariants} className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-purple-400" />
                <h3 className="text-base font-semibold">{t("What Our AI Detects")}</h3>
              </div>
              <motion.div variants={containerVariants} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {detects.map((d) => (
                  <motion.div key={d.title} variants={itemVariants} className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 ring-1 ring-white/10">
                      <d.icon className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t(d.title)}</p>
                      <p className="text-xs text-white/50">{t(d.desc)}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-5 flex items-center gap-2 text-xs text-white/50">
              <Lock className="h-3.5 w-3.5" />
              {t("Your videos are secure and private. We do not store your content.")}
            </motion.div>
          </motion.div>

          <motion.aside variants={itemVariants} className="relative z-0 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 ring-1 ring-purple-500/30">
                  <History className="h-4 w-4 text-purple-300" />
                </div>
                <h3 className="text-lg font-semibold">{t("Scan History")}</h3>
              </div>
              <div className="relative" ref={filterRef}>
                <motion.button
                  onClick={() => setFilterOpen((o) => !o)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 transition hover:bg-white/10"
                >
                  {t(currentFilterLabel)}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${filterOpen ? "rotate-180" : ""}`} />
                </motion.button>

                <AnimatePresence>
                  {filterOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-30 mt-2 w-44 overflow-hidden rounded-xl border border-white/10 bg-[#0f0f17] shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                    >
                      {filterOptions.map((opt) => {
                        const active = opt.value === historyFilter;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => {
                              setHistoryFilter(opt.value);
                              setFilterOpen(false);
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition ${
                              active ? "bg-purple-500/15 text-purple-200" : "text-white/70 hover:bg-white/[0.05]"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {opt.value === "QUICK" && <Zap className="h-3.5 w-3.5 text-blue-400" />}
                              {opt.value === "DEEP" && <Search className="h-3.5 w-3.5 text-purple-400" />}
                              {t(opt.label)}
                            </span>
                            {active && <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="space-y-3">
              {filteredHistory.length === 0 ? (
                <motion.div variants={itemVariants} className="rounded-2xl border border-white/10 bg-black/30 p-5 text-center text-sm text-white/50">
                  {historyFilter === "ALL" ? t("No scan history yet.") : t(`No scan history yet.`)}
                </motion.div>
              ) : (
                filteredHistory.slice(0, 5).map((h, i) => (
                  <motion.div
                    key={h.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    whileHover={{ scale: 1.01 }}
                    className="group rounded-2xl border border-white/10 bg-black/30 p-4 transition hover:border-white/20 hover:bg-black/40"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{h.fileName}</p>
                        <p className="mt-1 text-xs text-white/50">{new Date(h.scannedAt).toLocaleString()}</p>
                      </div>

                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setOpenHistoryMenuId((prev) => (prev === h.id ? null : h.id))}
                          className="rounded-lg p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        <AnimatePresence>
                          {openHistoryMenuId === h.id && (
                            <motion.div
                              initial={{ opacity: 0, y: -6, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.96 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="absolute right-0 z-40 mt-2 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#0f0f17] shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                            >
                              <button
                                type="button"
                                disabled={deletingHistoryId === h.id}
                                onClick={() => handleDeleteHistory(h.id)}
                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {deletingHistoryId === h.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                                {t("Delete")}
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1 text-xs">
                          {h.scanType === "QUICK" ? <Zap className="h-3 w-3 text-blue-400" /> : <Search className="h-3 w-3 text-purple-400" />}
                          <span className={h.scanType === "QUICK" ? "text-blue-400" : "text-purple-400"}>{t(h.scanType)}</span>
                        </div>
                        <p className="mt-1 text-[10px] text-white/40">{t(h.confidence)} {t("Confidence")}</p>
                      </div>

                      <div className="text-right">
                        <p className={`text-lg font-bold ${h.result === "FAKE" ? "text-red-400" : "text-emerald-400"}`}>
                          {h.fakePercentage}%
                        </p>
                        <p className={`text-xs font-semibold ${h.result === "FAKE" ? "text-red-400" : "text-emerald-400"}`}>
                          {t(h.result)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => router.push("/scan-history")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-medium transition hover:bg-white/10"
            >
              {t("View All History")} <ArrowRight className="h-4 w-4" />
            </motion.button>
          </motion.aside>
        </motion.section>
      </motion.div>
    </motion.main>
  );
}

function ScanOption({
  active,
  onClick,
  icon,
  title,
  desc,
  badge,
  badgeClass,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  title: string;
  desc: string;
  badge: string;
  badgeClass: string;
}) {
  const { t } = useTranslation();
  return (
    <motion.button
      type="button"
      variants={itemVariants}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
        active
          ? "border-purple-500/60 bg-purple-500/10 shadow-[0_0_25px_rgba(168,85,247,0.25)]"
          : "border-white/10 bg-white/[0.02] hover:border-white/20"
      }`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{t(title)}</p>
        <p className="mt-0.5 text-xs text-white/60">{t(desc)}</p>
        <span className={`mt-2 inline-block rounded-md px-2 py-0.5 text-[11px] font-medium ${badgeClass}`}>
          {t(badge)}
        </span>
      </div>
      <span
        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          active ? "border-purple-400 bg-purple-500" : "border-white/30"
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
    </motion.button>
  );
}