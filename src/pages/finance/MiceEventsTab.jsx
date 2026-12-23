import React, { useState } from "react";
import { Trash2 } from "lucide-react";

const RAB_CATEGORIES = [
  "Venue & F&B",
  "Produksi & AV",
  "Narasumber & Talent",
  "Marketing & Kit",
  "Logistik & Operasional",
];

export default function MiceEventsTab({
  finance,
  onUpdateFinance,
  formatCurrency,
  notify,
  cardClasses,
}) {
  const [eventForm, setEventForm] = useState({
    eventName: "",
    eventType: "Conference",
    eventDate: "",
    venueLocation: "",
    targetPax: "",
    ticketRevenue: "",
    sponsorRevenue: "",
    notes: "",
  });

  const [rabForms, setRabForms] = useState({});

  const getRabForm = (eventId) =>
    rabForms[eventId] || {
      category: "Venue & F&B",
      item: "",
      qty: 1,
      freq: 1,
      unitCost: "",
    };

  const updateRabForm = (eventId, next) => {
    setRabForms((prev) => ({ ...prev, [eventId]: next }));
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!eventForm.eventName.trim()) return;

    const newEvent = {
      id: "mice_" + Date.now(),
      eventName: eventForm.eventName.trim(),
      eventType: eventForm.eventType,
      eventDate: eventForm.eventDate,
      venueLocation: eventForm.venueLocation.trim(),
      targetPax: Number(eventForm.targetPax) || 0,
      ticketRevenue: Number(eventForm.ticketRevenue) || 0,
      sponsorRevenue: Number(eventForm.sponsorRevenue) || 0,
      notes: eventForm.notes.trim(),
      budgetItems: [],
    };

    onUpdateFinance({
      ...finance,
      miceEvents: [newEvent, ...(finance.miceEvents || [])],
    });
    setEventForm({
      eventName: "",
      eventType: "Conference",
      eventDate: "",
      venueLocation: "",
      targetPax: "",
      ticketRevenue: "",
      sponsorRevenue: "",
      notes: "",
    });
    notify("Event M.I.C.E ditambahkan!");
  };

  const handleDeleteEvent = (eventId) => {
    onUpdateFinance({
      ...finance,
      miceEvents: (finance.miceEvents || []).filter((ev) => ev.id !== eventId),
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

    onUpdateFinance({
      ...finance,
      miceEvents: (finance.miceEvents || []).map((ev) =>
        ev.id === eventId
          ? { ...ev, budgetItems: [...(ev.budgetItems || []), newItem] }
          : ev
      ),
    });

    updateRabForm(eventId, {
      category: "Venue & F&B",
      item: "",
      qty: 1,
      freq: 1,
      unitCost: "",
    });
    notify("Item RAB M.I.C.E ditambahkan!");
  };

  const handleDeleteRabItem = (eventId, itemId) => {
    onUpdateFinance({
      ...finance,
      miceEvents: (finance.miceEvents || []).map((ev) =>
        ev.id === eventId
          ? { ...ev, budgetItems: (ev.budgetItems || []).filter((it) => it.id !== itemId) }
          : ev
      ),
    });
  };

  return (
    <div className="space-y-6">
      {/* Form Tambah Event M.I.C.E */}
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h2 className="text-lg font-bold">M.I.C.E — Perencanaan & RAB Event Sederhana</h2>
        </div>

        <form onSubmit={handleAddEvent} className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <input
            type="text"
            placeholder="Nama Event..."
            value={eventForm.eventName}
            onChange={(e) => setEventForm({ ...eventForm, eventName: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <select
            value={eventForm.eventType}
            onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            <option value="Meeting" className="text-slate-900">Meeting</option>
            <option value="Incentive" className="text-slate-900">Incentive</option>
            <option value="Conference" className="text-slate-900">Conference</option>
            <option value="Exhibition" className="text-slate-900">Exhibition</option>
          </select>
          <input
            type="date"
            value={eventForm.eventDate}
            onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="text"
            placeholder="Lokasi Venue..."
            value={eventForm.venueLocation}
            onChange={(e) => setEventForm({ ...eventForm, venueLocation: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="number"
            placeholder="Target Peserta (Pax)..."
            value={eventForm.targetPax}
            onChange={(e) => setEventForm({ ...eventForm, targetPax: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="number"
            placeholder="Proyeksi Pendapatan Tiket / Registrasi..."
            value={eventForm.ticketRevenue}
            onChange={(e) => setEventForm({ ...eventForm, ticketRevenue: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="number"
            placeholder="Proyeksi Pendapatan Sponsor / Booth..."
            value={eventForm.sponsorRevenue}
            onChange={(e) => setEventForm({ ...eventForm, sponsorRevenue: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <div className="md:col-span-2 flex gap-2">
            <input
              type="text"
              placeholder="Catatan operasional & target utama event..."
              value={eventForm.notes}
              onChange={(e) => setEventForm({ ...eventForm, notes: e.target.value })}
              className="flex-1 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm shrink-0"
            >
              + Add Event M.I.C.E
            </button>
          </div>
        </form>
      </div>

      {/* Daftar Kartu Event M.I.C.E */}
      {(finance.miceEvents || []).map((ev) => {
        const items = ev.budgetItems || [];
        const totalBudget = items.reduce(
          (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.freq) || 1) * (Number(it.unitCost) || 0),
          0
        );
        const totalRevenue = (Number(ev.ticketRevenue) || 0) + (Number(ev.sponsorRevenue) || 0);
        const netProfit = totalRevenue - totalBudget;
        const costPerPax = Number(ev.targetPax) > 0 ? Math.round(totalBudget / Number(ev.targetPax)) : 0;
        const rabForm = getRabForm(ev.id);

        return (
          <div key={ev.id} className={`p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
            {/* Header Event */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-[11px] font-bold uppercase">
                    {ev.eventType}
                  </span>
                  <span className="text-xs text-slate-500">
                    {ev.eventDate} • {ev.venueLocation} • {ev.targetPax} Pax
                  </span>
                </div>
                <h3 className="text-lg font-black mt-1">{ev.eventName}</h3>
                {ev.notes && <p className="text-xs text-slate-500 mt-0.5">{ev.notes}</p>}
              </div>

              <button
                type="button"
                onClick={() => handleDeleteEvent(ev.id)}
                className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs"
                title="Hapus Event"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4 KPI Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                  Total Pendapatan
                </div>
                <div className="font-black text-emerald-600">
                  {formatCurrency(totalRevenue, finance.currency, finance.usdRate)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                <div className="text-[10px] text-rose-700 dark:text-rose-300 font-semibold">
                  Total Anggaran (RAB)
                </div>
                <div className="font-black text-rose-600">
                  {formatCurrency(totalBudget, finance.currency, finance.usdRate)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
                <div className="text-[10px] text-indigo-700 dark:text-indigo-300 font-semibold">
                  Net Profit / Loss
                </div>
                <div className={`font-black ${netProfit >= 0 ? "text-indigo-600" : "text-rose-600"}`}>
                  {formatCurrency(netProfit, finance.currency, finance.usdRate)}
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-semibold">Biaya / Pax</div>
                <div className="font-black">
                  {formatCurrency(costPerPax, finance.currency, finance.usdRate)}
                </div>
              </div>
            </div>

            {/* Form Tambah Item RAB */}
            <form
              onSubmit={(e) => handleAddRabItem(e, ev.id)}
              className="grid grid-cols-1 sm:grid-cols-6 gap-2"
            >
              <select
                value={rabForm.category}
                onChange={(e) =>
                  updateRabForm(ev.id, { ...rabForm, category: e.target.value })
                }
                className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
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
                onChange={(e) => updateRabForm(ev.id, { ...rabForm, item: e.target.value })}
                className="sm:col-span-2 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                min="1"
                placeholder="Qty"
                value={rabForm.qty}
                onChange={(e) => updateRabForm(ev.id, { ...rabForm, qty: e.target.value })}
                className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                min="1"
                placeholder="Hari/Freq"
                value={rabForm.freq}
                onChange={(e) => updateRabForm(ev.id, { ...rabForm, freq: e.target.value })}
                className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  placeholder="Harga Satuan"
                  value={rabForm.unitCost}
                  onChange={(e) =>
                    updateRabForm(ev.id, { ...rabForm, unitCost: e.target.value })
                  }
                  className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <button
                  type="submit"
                  className="px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  +
                </button>
              </div>
            </form>

            {/* Tabel RAB */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 px-2">Kategori</th>
                    <th className="py-2 px-2">Item Anggaran</th>
                    <th className="py-2 px-2 text-center">Qty</th>
                    <th className="py-2 px-2 text-center">Freq</th>
                    <th className="py-2 px-2 text-right">Harga Satuan</th>
                    <th className="py-2 px-2 text-right">Subtotal</th>
                    <th className="py-2 px-2 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-4 text-center text-slate-400">
                        Belum ada rincian item RAB. Tambahkan kebutuhan di atas.
                      </td>
                    </tr>
                  ) : (
                    items.map((it) => {
                      const subtotal =
                        (Number(it.qty) || 0) * (Number(it.freq) || 1) * (Number(it.unitCost) || 0);
                      return (
                        <tr
                          key={it.id}
                          className="border-b border-slate-100 dark:border-slate-800/60"
                        >
                          <td className="py-2 px-2 font-semibold text-indigo-600 dark:text-indigo-400">
                            {it.category}
                          </td>
                          <td className="py-2 px-2">{it.item}</td>
                          <td className="py-2 px-2 text-center">{it.qty}</td>
                          <td className="py-2 px-2 text-center">{it.freq}</td>
                          <td className="py-2 px-2 text-right">
                            {formatCurrency(it.unitCost, finance.currency, finance.usdRate)}
                          </td>
                          <td className="py-2 px-2 text-right font-bold">
                            {formatCurrency(subtotal, finance.currency, finance.usdRate)}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRabItem(ev.id, it.id)}
                              className="text-rose-500 hover:underline font-semibold"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      );
                    })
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