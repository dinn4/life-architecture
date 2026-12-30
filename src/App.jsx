import React, { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import PinLockScreen from "./components/PinLockScreen";
import {
  THEME_KEY,
  loadLocalData,
  saveLocalData,
  saveCloudChanges,
  subscribeCloudData,
  applyCustomLabels,
} from "./utils/storage";
import { TRANSLATIONS } from "./data/translations";
import { DEFAULT_DATA, createDefaultProfile } from "./data/defaultData";
import VisionPage from "./pages/VisionPage";
import DailyTasksPage from "./pages/DailyTasksPage";
import JournalPage from "./pages/JournalPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import DashboardPage from "./pages/DashboardPage";
import CouplePortalPage from "./pages/CouplePortalPage";
import CalendarPage from "./pages/CalendarPage";
import IdentityPage from "./pages/IdentityPage";
import FinancePage from "./pages/FinancePage";


export default function App() {
  const now = new Date();

  const [data, setData] = useState(() => loadLocalData(DEFAULT_DATA, createDefaultProfile));
  const [lang, setLang] = useState("id");
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved;
    } catch {}
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  const [activeTab, setActiveTab] = useState("couple");
  const [activeActor, setActiveActor] = useState("shared");
  const [unlockedActors, setUnlockedActors] = useState({});
  const [pinInput, setPinInput] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    const unsubscribe = subscribeCloudData(
      DEFAULT_DATA,
      createDefaultProfile,
      (cloudData) => {
        setData(cloudData);
      }
    );
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  };

  const persistData = (nextData) => {
    const prevData = data;
    setData(nextData);

    const ok = saveLocalData(nextData);
    if (!ok) {
      notify("Peringatan: Kapasitas penyimpanan browser penuh. Gunakan fitur Backup JSON.");
    }

    saveCloudChanges(prevData, nextData, DEFAULT_DATA).then((res) => {
      if (!res.ok) {
        notify("Gagal simpan ke Cloud: cek koneksi atau ukuran gambar/data.");
      }
    });
  };

  const t = applyCustomLabels(TRANSLATIONS[lang] || TRANSLATIONS.id, data.customLabels?.[lang]);
  const profileKeys = Object.keys(data.profiles || { partnerA: {}, partnerB: {} });
  const currentActorKey = activeActor === "shared" ? profileKeys[0] || "partnerA" : activeActor;
  const activeProfile = data.profiles[currentActorKey] || createDefaultProfile("Partner", "Strategist");
  const isSharedRoom = activeActor === "shared";

  const isLocked =
    !isSharedRoom &&
    Boolean(activeProfile?.pinCode) &&
    !unlockedActors[activeActor];

  const activeMonthObj = {
    index: selectedMonth,
    name: new Date(selectedYear, selectedMonth, 1).toLocaleString("id-ID", {
      month: "long",
    }),
    days: new Date(selectedYear, selectedMonth + 1, 0).getDate(),
  };

  const handleUnlock = (enteredPin) => {
    const input = String(enteredPin ?? pinInput).trim();
    const saved = String(activeProfile.pinCode || "").trim();

    if (input === saved) {
      setUnlockedActors((prev) => ({ ...prev, [currentActorKey]: true }));
      setPinInput("");
      notify("Akses ruang pribadi dibuka!");
    } else {
      notify("PIN salah. Silakan coba lagi.");
    }
  };

  const handleAddPartner = (name, role, pinCode) => {
    const cleanName = String(name || "").trim();
    const cleanRole = String(role || "").trim() || "Strategic Partner";
    const cleanPin = String(pinCode || "").trim();

    if (!cleanName) {
      notify("Nama partner wajib diisi.");
      return;
    }
    if (!cleanPin) {
      notify("Sandi / PIN wajib diisi untuk mendaftarkan partner.");
      return;
    }

    const id = "partner_" + Date.now();
    const newProfile = {
      ...createDefaultProfile(cleanName, cleanRole),
      pinCode: cleanPin,
    };

    const next = {
      ...data,
      profiles: {
        ...data.profiles,
        [id]: newProfile,
      },
    };
    persistData(next);
    setActiveActor(id);
    // Langsung terbuka setelah registrasi; jika ingin langsung terkunci, hapus baris bawah ini
    setUnlockedActors((prev) => ({ ...prev, [id]: true }));
    notify(`Profil partner "${cleanName}" berhasil didaftarkan dengan sandi!`);
  };

  const handleDeletePartner = (partnerId) => {
    const keys = Object.keys(data.profiles || {});
    if (keys.length <= 1) {
      notify("Minimal harus ada 1 partner tersisa.");
      return;
    }

    const targetName = data.profiles[partnerId]?.name || partnerId;
    if (!window.confirm(`Yakin ingin menghapus partner "${targetName}" beserta seluruh datanya?`)) {
      return;
    }

    const nextProfiles = { ...data.profiles };
    delete nextProfiles[partnerId];

    const next = {
      ...data,
      profiles: nextProfiles,
    };
    persistData(next);

    // Hapus status unlock jika ada
    setUnlockedActors((prev) => {
      const copy = { ...prev };
      delete copy[partnerId];
      return copy;
    });

    // Jika yang dihapus sedang aktif, pindah ke partner lain yang tersisa
    if (activeActor === partnerId) {
      const remainingKeys = Object.keys(nextProfiles);
      setActiveActor(remainingKeys[0] || "shared");
      setPinInput("");
    }

    notify(`Partner "${targetName}" berhasil dihapus.`);
  };

  const rootThemeClass = theme === "dark" ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900";
  const cardClasses =
    theme === "dark"
      ? "bg-slate-900/90 border-slate-800 backdrop-blur-md shadow-sm"
      : "bg-white/95 border-slate-200/90 backdrop-blur-md shadow-sm";

  const backgroundStyle = activeProfile.backgroundImage
    ? {
        backgroundImage: `linear-gradient(${
          theme === "dark"
            ? "rgba(2, 6, 23, 0.84), rgba(2, 6, 23, 0.88)"
            : "rgba(248, 250, 252, 0.86), rgba(248, 250, 252, 0.90)"
        }), url(${activeProfile.backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }
    : {};

  return (
    <div style={backgroundStyle} className={`min-h-screen transition-all duration-300 ${rootThemeClass}`}>
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-xl"
        >
          ✓ {toast}
        </div>
      )}

      <Header
        t={t}
        profiles={data.profiles}
        profileKeys={profileKeys}
        activeActor={activeActor}
        onSelectActor={(actorId) => {
          setActiveActor(actorId);
          setPinInput("");
          setActiveTab(actorId === "shared" ? "couple" : "dashboard");
        }}
        onAddPartner={handleAddPartner}
        onDeletePartner={handleDeletePartner}
        lang={lang}
        onToggleLang={() => setLang(lang === "id" ? "en" : "id")}
        theme={theme}
        onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
        cardClasses={cardClasses}
      />

      {isSharedRoom ? (
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          <div className={`p-3 rounded-2xl border flex flex-wrap gap-2 ${cardClasses}`}>
            <button
              type="button"
              onClick={() => setActiveTab("couple")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab !== "calendar"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              Ruang Tim & Kesepakatan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("calendar")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === "calendar"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              Kalender Publik (Bersama)
            </button>
          </div>

          {activeTab === "calendar" ? (
            <CalendarPage
              t={t}
              data={data}
              actorKey="shared"
              persistData={persistData}
              notify={notify}
              cardClasses={cardClasses}
            />
          ) : (
            <CouplePortalPage
              t={t}
              data={data}
              profile={activeProfile}
              persistData={persistData}
              notify={notify}
              cardClasses={cardClasses}
            />
          )}
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Sidebar
            t={t}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            cardClasses={cardClasses}
          />

          <main className="lg:col-span-3 space-y-6">
            {isLocked ? (
              <PinLockScreen
                profile={activeProfile}
                pinInput={pinInput}
                setPinInput={setPinInput}
                onUnlock={handleUnlock}
                onOpenShared={() => setActiveActor("shared")}
                cardClasses={cardClasses}
              />
            ) : (
              <>
                {activeTab === "dashboard" && (
                  <DashboardPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    activeMonthObj={activeMonthObj}
                    selectedMonth={selectedMonth}
                    setSelectedMonth={setSelectedMonth}
                    selectedYear={selectedYear}
                    setSelectedYear={setSelectedYear}
                    setActiveTab={setActiveTab}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "vision" && (
                  <VisionPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "daily" && (
                  <DailyTasksPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "journal" && (
                  <JournalPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "identity" && (
                  <IdentityPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    activeMonthObj={activeMonthObj}
                    selectedMonth={selectedMonth}
                    setSelectedMonth={setSelectedMonth}
                    selectedYear={selectedYear}
                    setSelectedYear={setSelectedYear}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "finance" && (
                  <FinancePage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "calendar" && (
                  <CalendarPage
                    t={t}
                    data={data}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "analytics" && (
                  <AnalyticsPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "couple" && (
                  <CouplePortalPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
                {activeTab === "settings" && (
                  <SettingsPage
                    t={t}
                    data={data}
                    profile={activeProfile}
                    actorKey={currentActorKey}
                    persistData={persistData}
                    notify={notify}
                    cardClasses={cardClasses}
                  />
                )}
              </>
            )}
          </main>
        </div>
      )}
    </div>
  );
}