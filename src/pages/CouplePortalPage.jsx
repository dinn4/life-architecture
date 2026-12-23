import React, { useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { getTodayISO } from "../utils/dateHelpers";

const getCommitmentStatus = (progress) => {
  if (progress >= 100) return "Selesai";
  if (progress <= 0) return "Belum Mulai";
  return "Sedang Berjalan";
};

const STATUS_BADGE = {
  Selesai: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  "Sedang Berjalan": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  "Belum Mulai": "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export default function CouplePortalPage({ t, data, profile, persistData, notify, cardClasses }) {
  const shared = data.sharedSpace || { commitments: [], reminders: [], syncJournal: [], agreements: [] };
  const [subTab, setSubTab] = useState("commitments");

  const [commitmentForm, setCommitmentForm] = useState({ title: "", owner: "Bersama", dueDate: getTodayISO() });
  const [reminderText, setReminderText] = useState("");
  const [journalNote, setJournalNote] = useState("");
  const [agreementText, setAgreementText] = useState("");

  const updateShared = (patch) => {
    persistData({
      ...data,
      sharedSpace: { ...shared, ...patch },
    });
  };

  const handleAddCommitment = (e) => {
    e.preventDefault();
    if (!commitmentForm.title.trim()) return;
    const item = {
      id: "sc_" + Date.now(),
      title: commitmentForm.title.trim(),
      owner: commitmentForm.owner || "Bersama",
      progress: 0,
      status: "Belum Mulai",
      dueDate: commitmentForm.dueDate,
    };
    updateShared({ commitments: [item, ...(shared.commitments || [])] });
    setCommitmentForm({ title: "", owner: "Bersama", dueDate: getTodayISO() });
    notify("Komitmen bersama ditambahkan!");
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!reminderText.trim()) return;
    updateShared({
      reminders: [{ id: "rem_" + Date.now(), text: reminderText.trim(), done: false }, ...(shared.reminders || [])],
    });
    setReminderText("");
    notify("Pengingat aksi ditambahkan!");
  };

  const handleAddJournal = (e) => {
    e.preventDefault();
    if (!journalNote.trim()) return;
    updateShared({
      syncJournal: [
        { id: "sj_" + Date.now(), date: getTodayISO(), author: profile.name, note: journalNote.trim() },
        ...(shared.syncJournal || []),
      ],
    });
    setJournalNote("");
    notify("Catatan sinkronisasi disimpan!");
  };

  const handleAddAgreement = (e) => {
    e.preventDefault();
    if (!agreementText.trim()) return;
    updateShared({
      agreements: [
        { id: "agr_" + Date.now(), text: agreementText.trim(), date: getTodayISO(), author: profile.name },
        ...(shared.agreements || []),
      ],
    });
    setAgreementText("");
    notify("Kesepakatan baru ditambahkan!");
  };

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h1 className="text-2xl font-bold">{t.couple.title}</h1>
          <p className="text-xs text-slate-500 mt-1">{t.couple.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "commitments", label: t.couple.tabs.commitments },
            { id: "reminders", label: t.couple.tabs.reminders },
            { id: "sharedJournal", label: t.couple.tabs.sharedJournal },
            { id: "agreements", label: t.couple.tabs.agreements || "Kesepakatan" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                subTab === tab.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "commitments" && (
        <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
          <form onSubmit={handleAddCommitment} className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <input
              type="text"
              placeholder="Judul komitmen bersama..."
              value={commitmentForm.title}
              onChange={(e) => setCommitmentForm({ ...commitmentForm, title: e.target.value })}
              className="md:col-span-2 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <select
              value={commitmentForm.owner}
              onChange={(e) => setCommitmentForm({ ...commitmentForm, owner: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
            >
              <option value="Bersama" className="text-slate-900">Bersama</option>
              <option value="Partner A" className="text-slate-900">Partner A</option>
              <option value="Partner B" className="text-slate-900">Partner B</option>
            </select>
            <input
              type="date"
              value={commitmentForm.dueDate}
              onChange={(e) => setCommitmentForm({ ...commitmentForm, dueDate: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </form>

          <div className="space-y-3">
            {(shared.commitments || []).map((sc) => {
              const status = getCommitmentStatus(sc.progress || 0);
              return (
                <div key={sc.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{sc.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_BADGE[status]}`}>
                          {status}
                        </span>
                      </div>
                      <div className="text-slate-500">PIC: {sc.owner} • Target: {sc.dueDate}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateShared({ commitments: shared.commitments.filter((c) => c.id !== sc.id) })
                      }
                      className="text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sc.progress || 0}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateShared({
                          commitments: shared.commitments.map((c) =>
                            c.id === sc.id ? { ...c, progress: val, status: getCommitmentStatus(val) } : c
                          ),
                        });
                      }}
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="font-black text-indigo-600 w-10 text-right">{sc.progress || 0}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "reminders" && (
        <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
          <form onSubmit={handleAddReminder} className="flex gap-2">
            <input
              type="text"
              placeholder="Tambah pengingat aksi tim..."
              value={reminderText}
              onChange={(e) => setReminderText(e.target.value)}
              className="flex-1 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
              + Add
            </button>
          </form>

          <div className="space-y-2">
            {(shared.reminders || []).map((rem) => (
              <div
                key={rem.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() =>
                    updateShared({
                      reminders: shared.reminders.map((r) => (r.id === rem.id ? { ...r, done: !r.done } : r)),
                    })
                  }
                  className="flex items-center gap-2.5 flex-1 text-left"
                >
                  {rem.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className={rem.done ? "line-through text-slate-400" : "font-medium"}>{rem.text}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateShared({ reminders: shared.reminders.filter((r) => r.id !== rem.id) })}
                  className="text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "sharedJournal" && (
        <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
          <form onSubmit={handleAddJournal} className="space-y-2">
            <textarea
              rows={3}
              placeholder="Tulis catatan sinkronisasi atau evaluasi baru..."
              value={journalNote}
              onChange={(e) => setJournalNote(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
              Simpan Catatan Sinkronisasi
            </button>
          </form>

          <div className="space-y-3">
            {(shared.syncJournal || []).map((entry) => (
              <div key={entry.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {entry.date} • {entry.author}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateShared({ syncJournal: shared.syncJournal.filter((j) => j.id !== entry.id) })
                    }
                    className="text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{entry.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "agreements" && (
        <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
          <form onSubmit={handleAddAgreement} className="flex gap-2">
            <input
              type="text"
              placeholder="Tulis kesepakatan atau aturan bersama..."
              value={agreementText}
              onChange={(e) => setAgreementText(e.target.value)}
              className="flex-1 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
              + Simpan
            </button>
          </form>

          <div className="space-y-2">
            {(shared.agreements || []).length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">Belum ada kesepakatan yang dicatat.</div>
            ) : (
              (shared.agreements || []).map((agr) => (
                <div
                  key={agr.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-medium leading-relaxed">{agr.text}</p>
                    <div className="text-[11px] text-slate-400">
                      {agr.date} • {agr.author}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateShared({ agreements: shared.agreements.filter((a) => a.id !== agr.id) })
                    }
                    className="text-rose-500 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}