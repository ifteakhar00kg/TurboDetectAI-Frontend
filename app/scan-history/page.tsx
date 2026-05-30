"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Download,
  Home,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "../../components/dashboard/ProfileDropdown";
import api from "@/lib/api";
import jsPDF from "jspdf";
import { useTranslation } from "react-i18next";

type Filter = "ALL" | "QUICK" | "DEEP";
type ScanType = "QUICK" | "DEEP";
type Result = "FAKE" | "REAL";

type HistoryItem = {
  id: number;
  fileName: string;
  scanType: ScanType;
  result: Result;
  percentage: number;
  confidence: string;
  date: string;
  detailed_analysis?: string;
};

const PAGE_SIZE = 10;

const filters: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All Results" },
  { value: "QUICK", label: "Quick Scans" },
  { value: "DEEP", label: "Deep Scans" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export default function ScanHistoryPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [filterOpen, setFilterOpen] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const filterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/api/video-detection/history");
        
        const mappedData: HistoryItem[] = response.data.map((item: any) => ({
          id: item.id,
          fileName: item.fileName,
          scanType: item.scanType as ScanType,
          result: item.result as Result,
          percentage: item.fakePercentage,
          confidence: item.confidence,
          date: new Date(item.scannedAt).toLocaleString(),
          detailed_analysis: item.detailed_analysis,
        }));
        
        setHistory(mappedData);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filtered = useMemo(() => {
    return history.filter((h) => {
      if (filter !== "ALL" && h.scanType !== filter) return false;
      if (search && !h.fileName.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    });
  }, [search, filter, history]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  useEffect(() => setVisible(PAGE_SIZE), [search, filter]);

  const stats = useMemo(
    () => ({
      total: history.length,
      fake: history.filter((h) => h.result === "FAKE").length,
      real: history.filter((h) => h.result === "REAL").length,
      quick: history.filter((h) => h.scanType === "QUICK").length,
      deep: history.filter((h) => h.scanType === "DEEP").length,
    }),
    [history]
  );

  const toggleAll = () => {
    if (selected.size === shown.length) setSelected(new Set());
    else setSelected(new Set(shown.map((s) => s.id)));
  };

  const toggleOne = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(t("Delete selected items permanently?"))) return;
    
    try {
      await Promise.all(
        Array.from(selected).map((id) => api.delete(`/api/video-detection/history/${id}`))
      );
      
      setHistory((prev) => prev.filter((h) => !selected.has(h.id)));
      setSelected(new Set());
    } catch (error) {
      console.error("Failed to delete history:", error);
      alert(t("Something went wrong while deleting."));
    }
  };

  const handleDownloadSummary = (item: HistoryItem) => {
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
      `${t("File Name")}: ${item.fileName}`,
      `${t("Scan Type")}: ${t(item.scanType)}`,
      `${t("Verdict")}: ${t(item.result)}`,
      `${t("Fake Probability")}: ${item.percentage}%`,
      `${t("Confidence")}: ${t(item.confidence)}`,
      `${t("Date")}: ${item.date}`,
    ];

    details.forEach((line) => {
      doc.text(line, margin, y);
      y += 10;
    });

    if (item.detailed_analysis) {
      y += 10;
      doc.setFontSize(16);
      doc.setTextColor(59, 130, 246); 
      doc.text(t("AI Detailed Analysis"), margin, y);
      y += 10;

      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50); 

      const splitText = doc.splitTextToSize(item.detailed_analysis, 170);
      
      for (let i = 0; i < splitText.length; i++) {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }
        doc.text(splitText[i], margin, y);
        y += 7;
      }
    }

    doc.save(`TurboDetect_${item.fileName.split('.')[0]}_Report.pdf`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="relative min-h-screen overflow-hidden bg-black text-white"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-900/20 via-black to-purple-900/20" />
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10"
      >
        <motion.nav
          variants={itemVariants}
          className="relative z-[100] grid grid-cols-3 items-center border-b border-white/10 px-6 py-5 backdrop-blur-xl md:px-10"
        >
          <button
            onClick={() => router.push("/dashboard")}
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
          <div />
          <div className="relative z-[120] justify-self-end">
            <ProfileDropdown />
          </div>
        </motion.nav>

        <motion.div
          variants={itemVariants}
          className="relative z-10 flex items-center gap-2 px-6 py-6 text-sm text-white/60 lg:px-10"
        >
          <Home className="h-4 w-4" />
          <button
            onClick={() => router.push("/dashboard")}
            className="transition hover:text-white"
          >
            {t("Dashboard")}
          </button>
          <ChevronRight className="h-4 w-4" />
          <button
            onClick={() => router.back()}
            className="transition hover:text-white"
          >
            {t("Video Detection")}
          </button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-white">{t("History")}</span>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="relative z-10 flex items-center gap-4 px-6 lg:px-10"
        >
          <motion.button
            whileHover={{ scale: 1.08, x: -2 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => router.back()}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl transition hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">{t("Scan History")}</h2>
            <p className="mt-1 text-sm text-white/60">
              {t("View and manage all your video detection scans")}
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="relative z-20 mt-8 flex flex-col gap-3 px-6 sm:flex-row lg:px-10"
        >
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Search by file name...")}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm placeholder:text-white/40 backdrop-blur-xl outline-none transition focus:border-purple-500/50 focus:bg-white/[0.06]"
            />
          </div>

          <div ref={filterRef} className="relative">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setFilterOpen((o) => !o)}
              className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm backdrop-blur-xl transition hover:bg-white/[0.08]"
            >
              {t(filters.find((f) => f.value === filter)?.label || "")}
              <ChevronDown
                className={`h-4 w-4 transition ${filterOpen ? "rotate-180" : ""}`}
              />
            </motion.button>

            <AnimatePresence>
              {filterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl"
                >
                  {filters.map((f) => (
                    <button
                      key={f.value}
                      onClick={() => {
                        setFilter(f.value);
                        setFilterOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-white/5 ${
                        filter === f.value ? "text-purple-300" : "text-white/80"
                      }`}
                    >
                      {t(f.label)}
                      {filter === f.value && (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="relative z-10 mt-6 flex items-center justify-between gap-3 px-6 lg:px-10"
        >
          <label className="flex cursor-pointer items-center gap-3 text-sm text-white/70">
            <input
              type="checkbox"
              checked={shown.length > 0 && selected.size === shown.length}
              onChange={toggleAll}
              className="h-4 w-4 rounded border-white/20 bg-white/[0.04] accent-purple-500"
            />
            {t("Select All")} ({filtered.length})
          </label>

          <AnimatePresence>
            {selected.size > 0 && (
              <motion.button
                initial={{ opacity: 0, x: 10, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 10, scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBulkDelete}
                className="inline-flex items-center gap-2 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 backdrop-blur-xl transition hover:bg-red-500/20"
              >
                <Trash2 className="h-4 w-4" />
                {t("Delete")} ({selected.size})
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          variants={containerVariants}
          className="relative z-10 mt-4 space-y-3 px-6 pb-6 lg:px-10"
        >
          <AnimatePresence mode="popLayout">
            {shown.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                whileHover={{ scale: 1.005, borderColor: "rgba(168,85,247,0.3)" }}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    checked={selected.has(item.id)}
                    onChange={() => toggleOne(item.id)}
                    className="h-4 w-4 rounded border-white/20 bg-white/[0.04] accent-purple-500"
                  />
                  <div>
                    <p className="font-semibold">{item.fileName}</p>
                    <p className="mt-0.5 text-xs text-white/50">{item.date}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      item.scanType === "QUICK"
                        ? "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30"
                        : "bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30"
                    }`}
                  >
                    {item.scanType === "QUICK" ? (
                      <Zap className="h-3 w-3" />
                    ) : (
                      <Search className="h-3 w-3" />
                    )}
                    {t(item.scanType)}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.result === "FAKE"
                        ? "bg-red-500/15 text-red-400 ring-1 ring-red-500/30"
                        : "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                    }`}
                  >
                    {t(item.result)}
                  </span>

                  <span
                    className={`text-sm font-bold ${
                      item.result === "FAKE" ? "text-red-400" : "text-emerald-400"
                    }`}
                  >
                    {item.percentage}%
                  </span>

                  <span className="text-xs text-white/50">
                    {t(item.confidence)} {t("Confidence")}
                  </span>

                  <motion.button
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDownloadSummary(item)}
                    title={t("Download summary")}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
                  >
                    <Download className="h-4 w-4" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-white/60 backdrop-blur-xl"
            >
              {t("No results found.")}
            </motion.div>
          )}

          {hasMore && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center pt-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-500 to-blue-600 px-6 py-3 text-sm font-semibold shadow-[0_0_30px_rgba(59,130,246,0.35)] transition hover:shadow-[0_0_50px_rgba(59,130,246,0.55)]"
              >
                {t("View More")}
                <ChevronDown className="h-4 w-4" />
              </motion.button>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          variants={containerVariants}
          className="relative z-10 grid grid-cols-2 gap-4 px-6 pb-12 lg:grid-cols-5 lg:px-10"
        >
          {[
            { label: "Total Scans", value: stats.total, color: "text-white" },
            { label: "Fake Detections", value: stats.fake, color: "text-red-400" },
            { label: "Authentic", value: stats.real, color: "text-emerald-400" },
            { label: "Quick Scans", value: stats.quick, color: "text-blue-400" },
            { label: "Deep Scans", value: stats.deep, color: "text-purple-400" },
          ].map((s) => (
            <motion.div
              key={s.label}
              variants={itemVariants}
              whileHover={{ scale: 1.03, y: -3 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl"
            >
              <p className="text-xs text-white/60">{t(s.label)}</p>
              <p className={`mt-2 text-3xl font-bold ${s.color}`}>{s.value}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.main>
  );
}