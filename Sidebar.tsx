"use client";

import type { NavTab } from "../types/edumanage";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  institutionName: string;
  academicYear: string;
  studentCount: number;
  pendingFeesCount: number;
}

interface NavItem {
  id: NavTab;
  label: string;
  badge?: number;
  badgeColor?: string;
  icon: string;
}

export default function Sidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  institutionName,
  academicYear,
  studentCount,
  pendingFeesCount,
}: SidebarProps) {
  const navItems: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    {
      id: "students",
      label: "Students",
      badge: studentCount,
      badgeColor: "bg-indigo-500/20 text-indigo-300",
      icon: "👨‍🎓",
    },
    { id: "teachers", label: "Teachers", icon: "👨‍🏫" },
    { id: "classes", label: "Classes", icon: "🏫" },
    { id: "attendance", label: "Attendance", icon: "📅" },
    { id: "exams", label: "Examinations", icon: "📝" },
    {
      id: "fees",
      label: "Fees",
      badge: pendingFeesCount > 0 ? pendingFeesCount : undefined,
      badgeColor: "bg-amber-500/20 text-amber-300",
      icon: "💰",
    },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between bg-slate-900 text-slate-100 transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-xl shadow-lg shadow-indigo-500/30">
                🎓
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white">
                  EduManage
                </h1>
                <p className="text-xs text-slate-400">Smart Campus Suite</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="btn btn-ghost btn-sm btn-circle text-slate-400 lg:hidden"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Navigation
          </p>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-base transition-transform duration-200 group-hover:scale-110">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>

                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : item.badgeColor ?? "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Academic Session Live
            </div>
            <p className="mt-1.5 truncate text-sm font-semibold text-white">
              {institutionName}
            </p>
            <p className="text-xs text-slate-400">Term: {academicYear}</p>
          </div>
        </div>
      </aside>
    </>
  );
}
