import React, { useState, useEffect } from "react";
import { Download, Upload, Trash2, Save, Lock } from "lucide-react";
import { createDefaultProfile } from "../data/defaultData";

export default function SettingsPage({
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
  onLockNow,
}) {
  const [name, setName] = useState(profile.name || "");
  const [role, setRole] = useState(profile.role || "");
  const [pinCode, setPinCode] = useState(profile.pinCode || "");
  const [customQuote, setCustomQuote] = useState(profile.customQuote || "");

  // Sinkronkan input saat pindah partner
  useEffect(() => {
    setName(profile.name || "");
    setRole(profile.role || "");
    setPinCode(profile.pinCode || "");
    setCustomQuote(profile.customQuote || "");
  }, [actorKey, profile]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          name: name.trim() || profile.name,
          role: role.trim() || profile.role,
          pinCode: pinCode.trim(),
          customQuote: customQuote.trim(),
        },
      },
    });
    notify("Pengaturan profil berhasil disimpan!");
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `life-architecture-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    notify("Backup JSON berhasil diunduh!");
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        persistData(parsed);
        notify("Data berhasil dipulihkan dari file backup!");
      } catch {
        notify("File JSON tidak valid.");
      }
    };
    reader.readAsText(file);
  };

  // Reset hanya untuk partner yang sedang aktif
  const handleResetPartner = () => {
    const targetName = profile.name || actorKey;
    if (
      !window.confirm(
        `Yakin ingin mereset seluruh data milik "${targetName}"? Data partner lain & Ruang Tim TIDAK akan ikut terhapus.`
      )
    ) {
      return;
    }

    const freshProfile = createDefaultProfile(
      profile.name || "Partner",
      profile.role || "Strategic Partner"
    );

    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...freshProfile,
          // Pertahankan PIN & kutipan pemilik agar tidak tiba-tiba terbuka tanpa sandi
          pinCode: profile.pinCode || "",
          customQuote: profile.customQuote || freshProfile.customQuote,
        },
      },
    });

    notify(`Data milik "${targetName}" berhasil direset.`);
  };

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h1 className="text-2xl font-bold">Setting</h1>
          <p className="text-xs text-slate-500 mt-1">
            Atur identitas profil aktif, PIN privasi, dan kelola cadangan data
            JSON.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Nama</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Peran / Jabatan
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                PIN Kunci Privasi (kosongkan jika tanpa PIN)
              </label>
              <input
                type="password"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="Misal: 1234"
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Kutipan / Prinsip Harian
              </label>
              <input
                type="text"
                value={customQuote}
                onChange={(e) => setCustomQuote(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Simpan Pengaturan
            </button>
            {profile.pinCode && onLockNow && (
              <button
                type="button"
                onClick={onLockNow}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" /> Kunci Sekarang
              </button>
            )}
          </div>
        </form>
      </div>

      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h2 className="text-base font-bold">Cadangan & Pemulihan Data</h2>
          <p className="text-xs text-slate-500 mt-1">
            Reset hanya mengosongkan data milik{" "}
            <strong>{profile.name || actorKey}</strong>. Data partner lain &
            Ruang Tim tetap aman.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Backup JSON
          </button>
          <label className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Import JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleResetPartner}
            className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Reset Data{" "}
            {(profile.name || "Partner").split(" ")[0]}
          </button>
        </div>
      </div>
    </div>
  );
}