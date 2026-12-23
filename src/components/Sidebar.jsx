import React from "react";
import {
  LayoutDashboard,
  UserCheck,
  Target,
  CheckSquare,
  BookOpen,
  Users,
  CalendarDays,
  Wallet,
  BarChart3,
  Settings,
} from "lucide-react";

export default function Sidebar({ t, activeTab, onSelectTab, cardClasses }) {
  const navItems = [
    { id: "dashboard", label: t.nav.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "identity", label: t.nav.identity, icon: <UserCheck className="w-4 h-4" /> },
    { id: "vision", label: t.nav.vision, icon: <Target className="w-4 h-4" /> },
    { id: "daily", label: t.nav.daily, icon: <CheckSquare className="w-4 h-4" /> },
    { id: "journal", label: t.nav.journal, icon: <BookOpen className="w-4 h-4" /> },
    { id: "couple", label: t.nav.couple, icon: <Users className="w-4 h-4" /> },
    { id: "calendar", label: t.nav.calendar, icon: <CalendarDays className="w-4 h-4" /> },
    { id: "finance", label: t.nav.finance, icon: <Wallet className="w-4 h-4" /> },
    { id: "analytics", label: t.nav.analytics, icon: <BarChart3 className="w-4 h-4" /> },
    { id: "settings", label: t.nav.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="lg:col-span-1 space-y-2">
      <div className={`p-3 rounded-2xl border ${cardClasses} sticky top-20 space-y-1`}>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full px-3.5 py-3 rounded-xl text-sm font-semibold flex items-center gap-3 transition-all ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}