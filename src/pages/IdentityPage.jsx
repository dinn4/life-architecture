import React, { useState } from "react";
import { MONTHS_ID, getDaysInMonth } from "../utils/dateHelpers";
import QualitiesTab from "./identity/QualitiesTab";
import PhysicalTab from "./identity/PhysicalTab";
import EmotionTab from "./identity/EmotionTab";
import RelationsTab from "./identity/RelationsTab";
import GenerosityTab from "./identity/GenerosityTab";
import TargetSkillTab from "./identity/TargetSkillTab";
import ReputationTab from "./identity/ReputationTab";
import PartnerPrinciplesTab from "./identity/PartnerPrinciplesTab";
import SpiritualTab from "./identity/SpiritualTab";

const IDENTITY_TABS = [
  { id: "qualities", label: "A. Karakter & 25+ Kualitas" },
  { id: "physical", label: "C. Identitas & Kebiasaan Fisik" },
  { id: "emotion", label: "D. Kesadaran Emosi" },
  { id: "relations", label: "E. Relasi & Sosial" },
  { id: "generosity", label: "F. Kedermawanan & Dampak" },
  { id: "targetSkill", label: "G. Target Skill & Pengembangan" },
  { id: "reputation", label: "H. Pengaruh & Reputasi" },
  { id: "partnerPrinciples", label: "I. Pasangan & Prinsip" },
  { id: "spiritual", label: "J. Spiritual" },
];

export default function IdentityPage({
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
}) {
  const [subTab, setSubTab] = useState("qualities");

  const safeMonth = Number.isInteger(selectedMonth)
    ? selectedMonth
    : new Date().getMonth();
  const safeYear = selectedYear || new Date().getFullYear();
  
  const activeMonthObj = {
  index: safeMonth,
  name:
    MONTHS_ID[safeMonth]?.name ||
    new Date(safeYear, safeMonth).toLocaleString("id-ID", { month: "long" }),
  days: getDaysInMonth(safeYear, safeMonth),
};

  const updateProfile = (patch) => {
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          ...patch,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border ${cardClasses}`}>
        <h1 className="text-2xl font-bold">
          Identitas & Kesenjangan (Identity & Gap)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Bangun fondasi karakter, kebiasaan fisik, stabilitas emosi, jejaring
          strategis, dampak sosial, dan spiritualitas secara terukur.
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {IDENTITY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                subTab === tab.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "qualities" && (
        <QualitiesTab
          profile={profile}
          activeMonthObj={activeMonthObj}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          selectedYear={selectedYear}
          updateProfile={updateProfile}
          persistData={() => persistData({ ...data })}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "physical" && (
        <PhysicalTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "emotion" && (
        <EmotionTab
          profile={profile}
          activeMonthObj={activeMonthObj}
          selectedMonth={safeMonth}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "relations" && (
        <RelationsTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "generosity" && (
        <GenerosityTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "targetSkill" && (
        <TargetSkillTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "reputation" && (
        <ReputationTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "partnerPrinciples" && (
        <PartnerPrinciplesTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {subTab === "spiritual" && (
        <SpiritualTab
          profile={profile}
          updateProfile={updateProfile}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {!["qualities", "physical", "emotion", "relations", "generosity", "targetSkill", "reputation"].includes(subTab) && (
        <div className={`p-6 rounded-2xl border text-xs text-slate-500 ${cardClasses}`}>
          Tab <strong>{IDENTITY_TABS.find((t) => t.id === subTab)?.label}</strong>{" "}
          siap dipasangkan begitu screenshot/potongan kode aslinya dikirim agar
          tampilan & field-nya sama persis 1:1.
        </div>
      )}
    </div>
  );
}