"use client";

import { useState } from "react";
import { WEEKLY_ATTENDANCE } from "../data/initialData";
import type { CourseClass, Student } from "../types/edumanage";

interface DashboardChartsProps {
  students: Student[];
  classes: CourseClass[];
  onNavigate: (tab: "attendance" | "classes" | "students") => void;
}

export default function DashboardCharts({
  students,
  classes,
  onNavigate,
}: DashboardChartsProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const avgAttendance =
    students.length > 0
      ? Math.round(
          students.reduce((acc, s) => acc + s.attendance, 0) / students.length
        )
      : 0;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Weekly Attendance Interactive Chart */}
      <div className="card-hover rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm xl:col-span-2">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">Weekly Attendance Pulse</h3>
            <p className="text-sm opacity-65">
              Hover bars to inspect daily turnout • Avg{" "}
              <span className="font-semibold text-indigo-500">
                {avgAttendance}%
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("attendance")}
            className="btn btn-sm btn-ghost text-indigo-500"
          >
            Mark Today →
          </button>
        </div>

        <div className="flex h-52 items-end justify-between gap-3 rounded-xl bg-base-200/60 px-4 pt-8 pb-4">
          {WEEKLY_ATTENDANCE.map((item) => {
            const isHovered = hoveredDay === item.day;
            return (
              <div
                key={item.day}
                onMouseEnter={() => setHoveredDay(item.day)}
                onMouseLeave={() => setHoveredDay(null)}
                className="group relative flex flex-1 flex-col items-center gap-2"
              >
                <div
                  className={`rounded-lg bg-slate-900 px-2 py-1 text-xs font-semibold text-white shadow transition-all duration-200 ${
                    isHovered
                      ? "opacity-100 -translate-y-1"
                      : "opacity-0 translate-y-1 pointer-events-none"
                  }`}
                >
                  {item.rate}%
                </div>

                <div className="flex h-32 w-full max-w-[44px] items-end rounded-xl bg-base-300/60 p-1">
                  <div
                    style={{ height: `${item.rate}%` }}
                    className={`w-full rounded-lg transition-all duration-300 ${
                      isHovered
                        ? "bg-gradient-to-t from-indigo-600 to-fuchsia-500 shadow-md shadow-indigo-500/30"
                        : "bg-gradient-to-t from-indigo-500 to-violet-400"
                    }`}
                  />
                </div>

                <span className="text-xs font-semibold opacity-75">
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Class Capacity Breakdown */}
      <div className="card-hover rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Class Occupancy</h3>
            <p className="text-sm opacity-65">Active batch utilization</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("classes")}
            className="btn btn-sm btn-ghost text-indigo-500"
          >
            View All →
          </button>
        </div>

        <div className="space-y-4">
          {classes.map((cls) => {
            const percent = Math.round((cls.enrolled / cls.capacity) * 100);
            return (
              <div key={cls.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{cls.name}</span>
                  <span className="text-xs font-medium opacity-70">
                    {cls.enrolled}/{cls.capacity} ({percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-base-200">
                  <div
                    style={{ width: `${percent}%` }}
                    className={`h-full rounded-full bg-gradient-to-r ${cls.accent} transition-all duration-500`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl bg-indigo-500/10 p-3.5 text-xs">
          <p className="font-semibold text-indigo-500">Quick Insight</p>
          <p className="mt-1 opacity-80">
            {students.filter((s) => s.status === "Pending").length} student(s)
            awaiting verification in directory.
          </p>
        </div>
      </div>
    </div>
  );
}
