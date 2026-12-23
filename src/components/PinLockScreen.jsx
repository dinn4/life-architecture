import React from "react";
import { Lock } from "lucide-react";

export default function PinLockScreen({
  profile,
  pinInput,
  setPinInput,
  onUnlock,
  onOpenShared,
  cardClasses,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onUnlock === "function") {
      onUnlock(pinInput);
    }
  };

  return (
    <div
      className={`p-8 rounded-2xl border max-w-md mx-auto my-10 text-center space-y-4 ${cardClasses}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6" />
      </div>

      <h2 className="text-lg font-bold">
        Ruang Pribadi Terkunci ({profile?.name || "Partner"})
      </h2>

      <p className="text-xs text-slate-500">
        Profil ini dilindungi PIN privasi. Masukkan PIN pemilik untuk mengakses
        data pribadi, atau buka <strong>RUANG TIM (Bersama)</strong> untuk
        kolaborasi.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password"
          placeholder="Masukkan PIN..."
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value)}
          className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-center text-sm tracking-widest font-bold"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onOpenShared?.()}
            className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Buka Ruang Tim
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
          >
            Buka Kunci
          </button>
        </div>
      </form>
    </div>
  );
}