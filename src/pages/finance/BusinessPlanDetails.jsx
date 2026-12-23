import React from "react";

export default function BusinessPlanDetails({ plan }) {
  return (
    <div className="space-y-3">
      {/* SAM & SOM */}
      <div className="space-y-2 text-xs">
        <div className="w-[86%] mx-auto px-3 py-2 rounded-lg bg-blue-600/15 border border-blue-500/30 flex justify-between items-center">
          <span className="font-black text-blue-700 dark:text-blue-300">SAM</span>
          <span className="font-semibold truncate ml-2">{plan.sam || "-"}</span>
        </div>
        <div className="w-[72%] mx-auto px-3 py-2 rounded-lg bg-emerald-600/15 border border-emerald-500/30 flex justify-between items-center">
          <span className="font-black text-emerald-700 dark:text-emerald-300">SOM</span>
          <span className="font-semibold truncate ml-2">{plan.som || "-"}</span>
        </div>
      </div>

      {/* 3 Kolom Detail Bisnis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 space-y-1">
          <div className="font-bold text-slate-700 dark:text-slate-200">
            Rencana Penggunaan Modal
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {plan.capitalUsagePlan || "-"}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 space-y-1">
          <div className="font-bold text-slate-700 dark:text-slate-200">
            Alasan Tutup / Terus Dijalankan
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {plan.continueOrCloseReason || "-"}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 space-y-1">
          <div className="font-bold text-slate-700 dark:text-slate-200">
            Catatan Khusus Bisnis
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {plan.specialNotes || "-"}
          </p>
        </div>
      </div>

      {/* Gambar BMC */}
      {plan.bmcImage && (
        <div className="pt-1">
          <div className="text-xs font-bold mb-2">Business Model Canvas (BMC)</div>
          <img
            src={plan.bmcImage}
            alt="BMC"
            className="max-h-60 rounded-xl border border-slate-200 dark:border-slate-700 object-contain"
          />
        </div>
      )}
    </div>
  );
}