"use client";

import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Edit3,
  LogOut,
  Mic,
  Save,
  ScanFace,
  User,
  Video,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import i18nCustom from "../../i18n";

type Profile = {
  id: number;
  fullName: string;
  email: string;
  profileImageUrl: string | null;
};

type Stats = {
  videos: number;
  voice: number;
  faces: number;
};

type StatProps = {
  icon: any;
  value: number;
  label: string;
  color: string;
};

export default function ProfileDropdown() {
  const { t } = useTranslation();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tempName, setTempName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [currentLang, setCurrentLang] = useState("en");

  const [stats, setStats] = useState<Stats>({
    videos: 0,
    voice: 0,
    faces: 0,
  });

  const backendUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8082";

  useEffect(() => {
    const savedLang = localStorage.getItem("language") || "en";
    setCurrentLang(savedLang);
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/api/profile");

      setProfile(response.data);
      setTempName(response.data.fullName);

      if (response.data.profileImageUrl) {
        setProfileImage(`${backendUrl}${response.data.profileImageUrl}`);
      }
    } catch (error) {
      console.log(error);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/signin");
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get("/api/video-detection/stats");

      setStats({
        videos: response.data.videos || 0,
        voice: response.data.voice || 0,
        faces: response.data.faces || 0,
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchStats();
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchStats();
    }
  }, [isOpen]);

  const handleSave = async () => {
    try {
      const response = await api.put("/api/profile/name", {
        fullName: tempName,
      });

      setProfile(response.data);
      setTempName(response.data.fullName);
      setIsEditing(false);
    } catch (error) {
      alert("Name update failed");
    }
  };

  const handleCancel = () => {
    setTempName(profile?.fullName || "");
    setIsEditing(false);
  };

  const handleImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setProfileImage(previewUrl);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await api.post("/api/profile/image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProfile(response.data);

      if (response.data.profileImageUrl) {
        setProfileImage(`${backendUrl}${response.data.profileImageUrl}`);
      }
    } catch (error) {
      alert("Image upload failed");
      fetchProfile();
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    document.cookie = "token=; path=/; max-age=0";
    router.push("/signin");
  };

  const handleLanguageChange = () => {
    const newLang = currentLang === "en" ? "bn" : "en";
    
    i18nCustom.changeLanguage(newLang);
    localStorage.setItem("language", newLang);
    setCurrentLang(newLang);
  };

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen(!isOpen)}
        className="group relative rounded-full"
      >
        <div className="absolute -inset-2 rounded-full opacity-0 blur-2xl transition-all duration-300 group-hover:opacity-100">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/50 via-purple-500/50 to-orange-400/40" />
        </div>

        <div className="relative flex items-center gap-3 rounded-full border border-white/10 bg-[#0d101c] px-3 py-2 transition-all duration-300 group-hover:border-purple-400/70 group-hover:bg-[#13182a]">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-purple-400 bg-gradient-to-br from-blue-500 to-purple-600">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <User size={20} />
            )}
          </div>

          <span className="hidden font-medium text-white sm:block">
            {profile?.fullName || t("profile", "Profile")}
          </span>
        </div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 top-16 z-50 w-[calc(100vw-32px)] max-w-[430px] rounded-3xl border border-purple-500/30 bg-[#0d101c]/95 p-4 shadow-[0_0_50px_rgba(168,85,247,0.30)] backdrop-blur-xl sm:p-6"
          >
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-purple-400 bg-gradient-to-br from-blue-500 to-purple-600">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={34} />
                  )}
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 rounded-full bg-purple-500 p-2 text-white hover:bg-purple-400"
                >
                  <Camera size={15} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <div className="flex-1">
                {isEditing ? (
                  <div>
                    <input
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-purple-400"
                    />

                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={handleSave}
                        className="flex items-center gap-2 rounded-xl bg-green-500/20 px-3 py-2 text-sm text-green-400"
                      >
                        <Save size={16} />
                        {t("save", "Save")}
                      </button>

                      <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 rounded-xl bg-red-500/20 px-3 py-2 text-sm text-red-400"
                      >
                        <X size={16} />
                        {t("cancel", "Cancel")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xl font-bold text-white">
                        {profile?.fullName || t("loading", "Loading...")}
                      </h3>

                      <button
                        onClick={() => setIsEditing(true)}
                        className="rounded-lg bg-white/5 p-2 text-purple-400 hover:bg-purple-500/20"
                      >
                        <Edit3 size={16} />
                      </button>
                    </div>

                    <p className="mt-1 text-sm text-gray-400">
                      {profile?.email || ""}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <StatCard
                icon={Video}
                value={stats.videos}
                label={t("videos", "Videos")}
                color="text-blue-400"
              />

              <StatCard
                icon={Mic}
                value={stats.voice}
                label={t("voice", "Voice")}
                color="text-purple-400"
              />

              <StatCard
                icon={ScanFace}
                value={stats.faces}
                label={t("faces", "Faces")}
                color="text-orange-400"
              />
            </div>

            <div className="mt-5 border-t border-white/10 pt-4 flex flex-col gap-1">
              <button
                onClick={handleLanguageChange}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-white transition hover:bg-purple-500/10"
              >
                <span>🌐</span>
                <span>{currentLang === "en" ? "বাংলা" : "English"}</span>
              </button>

              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-red-400 transition hover:bg-red-500/10"
              >
                <LogOut size={18} />
                {t("logout", "Logout")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ icon: Icon, value, label, color }: StatProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-black/25 px-2 py-3">
      <Icon className={`mb-2 h-5 w-5 ${color}`} />
      <p className="text-lg font-bold text-white">{value}</p>
      <p className="text-xs text-white/50">{label}</p>
    </div>
  );
}