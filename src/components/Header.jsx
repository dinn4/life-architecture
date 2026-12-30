import React, { useState } from "react";
import { Lock, Plus, Globe, Moon, Sun, Trash2, Users } from "lucide-react";

export default function Header({
  t,
  profiles,
  profileKeys,
  activeActor,
  onSelectActor,
  onAddPartner,
  onDeletePartner,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  cardClasses,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPartner, setNewPartner] = useState({ name: "", role: "", pinCode: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newPartner.name.trim() || !newPartner.pinCode.trim()) return;
    onAddPartner(
      newPartner.name.trim(),
      newPartner.role.trim() || "Strategic Partner",
      newPartner.pinCode.trim()
    );
    setNewPartner({ name: "", role: "", pinCode: "" });
    setShowAddForm(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 space-y-2.5 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-4">
        {/* Baris 1: Brand + Tombol Utility */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-600/25 shrink-0">
              LA
            </div>
            <div className="min-w-0">
              <div className="text-[11px] sm:text-xs font-black tracking-widest uppercase text-indigo-600 dark:text-indigo-400 truncate">
                {t.brand}
              </div>
              <div className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Professional Life Architecture
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 lg:order-3">
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-2.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1"
              title="Tambah Profil Partner Baru"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Partner</span>
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-amber-500 dark:text-amber-400"
              aria-label="Toggle Theme"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Baris 2 (HP) / Tengah (Desktop): Switcher Ruang Tim & Partner */}
        <div className="overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0 lg:order-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
            <button
              type="button"
              onClick={() => onSelectActor("shared")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                activeActor === "shared"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{t.extra.ourLifeLabel}</span>
            </button>

            {profileKeys.map((key, idx) => {
              const p = profiles[key];
              const isLocked = !!p?.pinCode;
              const label = p?.name
                ? `${p.name.split(" ")[0]} (${String.fromCharCode(65 + idx)})`
                : key;

              return (
                <div key={key} className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectActor(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                      activeActor === key
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {isLocked && <Lock className="w-3 h-3" />}
                    <span>{label}</span>
                  </button>

                  {profileKeys.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePartner(key);
                      }}
                      title={`Hapus ${label}`}
                      className="hidden sm:inline-flex ml-0.5 mr-0.5 p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Form Tambah Partner */}
      {showAddForm && (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 pb-3">
          <form
            onSubmit={handleSubmit}
            className={`p-3.5 sm:p-4 rounded-xl border border-emerald-500/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 ${cardClasses}`}
          >
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
              + Tambah Partner:
            </span>
            <input
              type="text"
              placeholder="Nama Partner..."
              value={newPartner.name}
              onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
              required
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="text"
              placeholder="Peran / Jabatan..."
              value={newPartner.role}
              onChange={(e) => setNewPartner({ ...newPartner, role: e.target.value })}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="password"
              placeholder="Buat Sandi / PIN..."
              value={newPartner.pinCode}
              onChange={(e) => setNewPartner({ ...newPartner, pinCode: e.target.value })}
              required
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold shadow-sm"
              >
                Simpan
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewPartner({ name: "", role: "", pinCode: "" });
                  setShowAddForm(false);
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}