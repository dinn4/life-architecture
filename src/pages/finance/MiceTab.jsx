import React, { useState } from "react";
import { Trash2 } from "lucide-react";

const EVENT_TYPES = [
  { value: "Meeting", label: "Meeting (Rapat / Forum Bisnis)" },
  { value: "Incentive", label: "Incentive (Perjalanan / Apresiasi Tim)" },
  { value: "Conference", label: "Conference (Seminar / Summit)" },
  { value: "Exhibition", label: "Exhibition (Pameran / Expo)" },
];

const RAB_CATEGORIES = [
  "Venue & F&B",
  "Produksi & AV",
  "Narasumber & Talent",
  "Marketing & Kit",
  "Logistik & Operasional",
];

const EMPTY_EVENT_FORM = {
  eventName: "",
  eventType: "Meeting",
  eventDate: "2026-12-15",
  venueLocation: "",
  targetPax: "",
  ticketRevenue: "",
  sponsorRevenue: "",
  notes: "",
};

const EMPTY_RAB_FORM = {
  category: "Venue & F&B",
  item: "",
  qty: 1,
  freq: 1,
  unitCost: "",
};

export default function MiceTab({
  finance,
  updateFinance,
  formatMoney,
  notify,
  cardClasses,
}) {
  const events = finance.miceEvents || [];
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const [rabForms, setRabForms] = useState({});

  const getRabForm = (eventId) => rabForms[eventId] || EMPTY_RAB_FORM;

  const setRabField = (eventId, patch) => {
    setRabForms((prev) => ({
      ...prev,
      [eventId]: { ...getRabForm(eventId), ...patch },
    }));
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!eventForm.eventName.trim()) return;

    const newEvent = {
      id: "mice_" + Date.now(),
      eventName: eventForm.eventName.trim(),
      eventType: eventForm.eventType,
      eventDate: eventForm.eventDate,
      venueLocation: eventForm.venueLocation.trim() || "-",
      targetPax: Number(eventForm.targetPax) || 0,
      ticketRevenue: Number(eventForm.ticketRevenue) || 0,
      sponsorRevenue: Number(eventForm.sponsorRevenue) || 0,
      budgetItems: [],
      notes: eventForm.notes.trim(),
    };

    updateFinance({ miceEvents: [newEvent, ...events] });
    setEventForm(EMPTY_EVENT_FORM);
    notify("Proyek M.I.C.E baru berhasil ditambahkan!");
  };

  const handleDeleteEvent = (eventId) => {
    updateFinance({
      miceEvents: events.filter((ev) => ev.id !== eventId),
    });
    notify("Event M.I.C.E dihapus.");
  };

  const handleAddRabItem = (e, eventId) => {
    e.preventDefault();
    const form = getRabForm(eventId);
    if (!form.item.trim() || !form.unitCost) return;

    const newItem = {
      id: "mi_" + Date.now(),
      category: form.category,
      item: form.item.trim(),
      qty: Number(form.qty) || 1,
      freq: Number(form.freq) || 1,
      unitCost: Number(form.unitCost) || 0,
    };

    updateFinance({
      miceEvents: events.map((ev) =>
        ev.id === eventId
          ? { ...ev, budgetItems: [...(ev.budgetItems || []), newItem] }
          : ev
      ),
    });

    setRabForms((prev) => ({ ...prev, [eventId]: EMPTY_RAB_FORM }));
    notify("Item RAB M.I.C.E ditambahkan!");
  };

  const handleDeleteRabItem = (eventId, itemId) => {
    updateFinance({
      miceEvents: events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              budgetItems: (ev.budgetItems || []).filter((x) => x.id !== itemId),
            }
          : ev
      ),
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h2 className="text-base sm:text-lg font-bold">
            M.I.C.E — Perencanaan & RAB Event Sederhana
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Format terstruktur untuk mengelola anggaran & proyeksi profit event
            (Meetings, Incentives, Conferences, Exhibitions) per divisi/kategori
            biaya.
          </p>
        </div>

        <form
          onSubmit={handleAddEvent}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
        >
          <input
            type="text"
            placeholder="Nama Event M.I.C.E..."
            value={eventForm.eventName}
            onChange={(e) =>
              setEventForm({ ...eventForm, eventName: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          />
          <select
            value={eventForm.eventType}
            onChange={(e) =>
              setEventForm({ ...eventForm, eventType: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value} className="text-slate-900">
                {t.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={eventForm.eventDate}
            onChange={(e) =>
              setEventForm({ ...eventForm, eventDate: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="text"
            placeholder="Lokasi / Venue..."
            value={eventForm.venueLocation}
            onChange={(e) =>
              setEventForm({ ...eventForm, venueLocation: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="number"
            placeholder="Target Peserta (Pax)..."
            value={eventForm.targetPax}
            onChange={(e) =>
              setEventForm({ ...eventForm, targetPax: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="number"
            placeholder="Proyeksi Pendapatan Tiket / Registrasi..."
            value={eventForm.ticketRevenue}
            onChange={(e) =>
              setEventForm({ ...eventForm, ticketRevenue: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="number"
            placeholder="Proyeksi Pendapatan Sponsor / Booth..."
            value={eventForm.sponsorRevenue}
            onChange={(e) =>
              setEventForm({ ...eventForm, sponsorRevenue: e.target.value })
            }
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
            <input
              type="text"
              placeholder="Catatan operasional & target utama event..."
              value={eventForm.notes}
              onChange={(e) =>
                setEventForm({ ...eventForm, notes: e.target.value })
              }
              className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm whitespace-nowrap shrink-0"
            >
              + Add Event M.I.C.E
            </button>
          </div>
        </form>
      </div>

      {events.map((ev) => {
        const budgetItems = ev.budgetItems || [];
        const totalBudget = budgetItems.reduce(
          (acc, x) =>
            acc +
            (Number(x.qty) || 0) *
              (Number(x.freq) || 1) *
              (Number(x.unitCost) || 0),
          0
        );
        const totalRevenue =
          (Number(ev.ticketRevenue) || 0) + (Number(ev.sponsorRevenue) || 0);
        const netProfit = totalRevenue - totalBudget;
        const costPerPax =
          Number(ev.targetPax) > 0
            ? Math.round(totalBudget / Number(ev.targetPax))
            : 0;
        const rabForm = getRabForm(ev.id);

        return (
          <div
            key={ev.id}
            className={`p-4 sm:p-6 rounded-2xl border space-y-4 sm:space-y-5 ${cardClasses}`}
          >
            <div className="flex items-start justify-between gap-2 sm:gap-3 border-b border-slate-200 dark:border-slate-800 pb-3 sm:pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-[11px] font-bold uppercase shrink-0">
                    {ev.eventType}
                  </span>
                  <span className="text-xs text-slate-500 break-words">
                    {ev.eventDate} • {ev.venueLocation} • {ev.targetPax} Pax
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black mt-1 break-words">
                  {ev.eventName}
                </h3>
                {ev.notes && (
                  <p className="text-xs text-slate-500 mt-0.5 break-words">
                    {ev.notes}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteEvent(ev.id)}
                className="text-rose-500 p-1 shrink-0"
                title="Hapus Event"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 min-w-0">
                <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                  Total Pendapatan
                </div>
                <div className="font-black text-emerald-600 break-words">
                  {formatMoney(totalRevenue)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 min-w-0">
                <div className="text-[10px] text-rose-700 dark:text-rose-300 font-semibold">
                  Total Anggaran (RAB)
                </div>
                <div className="font-black text-rose-600 break-words">
                  {formatMoney(totalBudget)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 min-w-0">
                <div className="text-[10px] text-indigo-700 dark:text-indigo-300 font-semibold">
                  Net Profit / Loss
                </div>
                <div
                  className={`font-black break-words ${
                    netProfit >= 0 ? "text-indigo-600" : "text-rose-600"
                  }`}
                >
                  {formatMoney(netProfit)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 min-w-0">
                <div className="text-[10px] text-slate-500 font-semibold">
                  Biaya / Pax
                </div>
                <div className="font-black break-words">
                  {formatMoney(costPerPax)}
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => handleAddRabItem(e, ev.id)}
              className="grid grid-cols-1 sm:grid-cols-6 gap-2"
            >
              <select
                value={rabForm.category}
                onChange={(e) =>
                  setRabField(ev.id, { category: e.target.value })
                }
                className="w-full min-w-0 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
              >
                {RAB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="text-slate-900">
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Uraian kebutuhan RAB..."
                value={rabForm.item}
                onChange={(e) => setRabField(ev.id, { item: e.target.value })}
                className="w-full min-w-0 sm:col-span-2 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                min="1"
                placeholder="Qty"
                value={rabForm.qty}
                onChange={(e) => setRabField(ev.id, { qty: e.target.value })}
                className="w-full min-w-0 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                min="1"
                placeholder="Hari/Freq"
                value={rabForm.freq}
                onChange={(e) => setRabField(ev.id, { freq: e.target.value })}
                className="w-full min-w-0 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <div className="flex gap-1.5 min-w-0">
                <input
                  type="number"
                  placeholder="Harga Satuan"
                  value={rabForm.unitCost}
                  onChange={(e) =>
                    setRabField(ev.id, { unitCost: e.target.value })
                  }
                  className="w-full flex-1 min-w-0 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
                >
                  +
                </button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 whitespace-nowrap">
                    <th className="py-2 pr-3 font-semibold">Kategori</th>
                    <th className="py-2 pr-3 font-semibold">Uraian</th>
                    <th className="py-2 pr-3 font-semibold text-right">Qty</th>
                    <th className="py-2 pr-3 font-semibold text-right">Freq</th>
                    <th className="py-2 pr-3 font-semibold text-right">
                      Harga Satuan
                    </th>
                    <th className="py-2 pr-3 font-semibold text-right">
                      Subtotal
                    </th>
                    <th className="py-2 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {budgetItems.map((row) => {
                    const subtotal =
                      (Number(row.qty) || 0) *
                      (Number(row.freq) || 1) *
                      (Number(row.unitCost) || 0);
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-slate-100 dark:border-slate-800/60"
                      >
                        <td className="py-2 pr-3 font-semibold whitespace-nowrap">
                          {row.category}
                        </td>
                        <td className="py-2 pr-3 min-w-[140px]">{row.item}</td>
                        <td className="py-2 pr-3 text-right whitespace-nowrap">
                          {row.qty}
                        </td>
                        <td className="py-2 pr-3 text-right whitespace-nowrap">
                          {row.freq}
                        </td>
                        <td className="py-2 pr-3 text-right whitespace-nowrap">
                          {formatMoney(row.unitCost)}
                        </td>
                        <td className="py-2 pr-3 text-right font-bold whitespace-nowrap">
                          {formatMoney(subtotal)}
                        </td>
                        <td className="py-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleDeleteRabItem(ev.id, row.id)}
                            className="text-rose-500"
                            title="Hapus Item"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {budgetItems.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-4 text-center text-slate-400"
                      >
                        Belum ada item RAB. Tambahkan pada form di atas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}