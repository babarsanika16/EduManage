"use client";

import { useState } from "react";
import type {
  AttendanceMark,
  CourseClass,
  ExamRecord,
  FeeRecord,
  InstitutionSettings,
  NavTab,
  Student,
  Teacher,
} from "../types/edumanage";

interface ModulesViewProps {
  activeTab: Exclude<NavTab, "dashboard" | "students">;
  students: Student[];
  teachers: Teacher[];
  classes: CourseClass[];
  exams: ExamRecord[];
  fees: FeeRecord[];
  attendanceMarks: Record<number, AttendanceMark>;
  settings: InstitutionSettings;
  theme: "light" | "dark";
  onToggleTeacherAvailability: (id: number) => void;
  onMarkAttendance: (studentId: number, mark: AttendanceMark) => void;
  onMarkFeePaid: (feeId: number) => void;
  onSaveSettings: (next: InstitutionSettings) => void;
  onToggleTheme: () => void;
  onResetDemoData: () => void;
}

export default function ModulesView({
  activeTab,
  students,
  teachers,
  classes,
  exams,
  fees,
  attendanceMarks,
  settings,
  theme,
  onToggleTeacherAvailability,
  onMarkAttendance,
  onMarkFeePaid,
  onSaveSettings,
  onToggleTheme,
  onResetDemoData,
}: ModulesViewProps) {
  const [teacherQuery, setTeacherQuery] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [draftSettings, setDraftSettings] =
    useState<InstitutionSettings>(settings);

  if (activeTab === "teachers") {
    const filteredTeachers = teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(teacherQuery.toLowerCase()) ||
        t.subject.toLowerCase().includes(teacherQuery.toLowerCase()) ||
        t.department.toLowerCase().includes(teacherQuery.toLowerCase())
    );

    return (
      <div className="animate-fade-up space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <div>
            <h3 className="text-xl font-bold">Faculty Directory</h3>
            <p className="text-sm opacity-65">
              Toggle availability status or search faculty by department
            </p>
          </div>
          <input
            type="text"
            value={teacherQuery}
            onChange={(e) => setTeacherQuery(e.target.value)}
            placeholder="🔍 Search faculty or subject..."
            className="input input-bordered w-full sm:w-72"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredTeachers.map((teacher) => (
            <div
              key={teacher.id}
              className="card-hover rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-lg font-bold text-indigo-500">
                    {teacher.name
                      .replace("Dr. ", "")
                      .replace("Prof. ", "")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold">{teacher.name}</h4>
                    <p className="text-sm opacity-70">
                      {teacher.subject} • {teacher.department}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleTeacherAvailability(teacher.id)}
                  className={`badge cursor-pointer border-none px-3 py-3 font-medium ${
                    teacher.available
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {teacher.available ? "● On Campus" : "○ On Leave"}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-base-200 pt-3 text-xs opacity-75">
                <span>{teacher.email}</span>
                <span>
                  {teacher.experience} • {teacher.classesCount} Classes
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "classes") {
    return (
      <div className="animate-fade-up grid grid-cols-1 gap-5 md:grid-cols-2">
        {classes.map((cls) => {
          const percent = Math.round((cls.enrolled / cls.capacity) * 100);
          return (
            <div
              key={cls.id}
              className="card-hover overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm"
            >
              <div className={`h-2 bg-gradient-to-r ${cls.accent}`} />
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="badge badge-outline badge-sm">
                      {cls.section}
                    </span>
                    <h3 className="mt-2 text-xl font-bold">{cls.name}</h3>
                    <p className="text-sm opacity-70">Lead: {cls.teacher}</p>
                  </div>
                  <span className="rounded-xl bg-base-200 px-3 py-1.5 text-xs font-semibold">
                    {cls.room}
                  </span>
                </div>

                <p className="mt-4 text-xs font-medium opacity-70">
                  🕒 {cls.schedule}
                </p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Seat Occupancy</span>
                    <span>
                      {cls.enrolled}/{cls.capacity} ({percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-base-200">
                    <div
                      style={{ width: `${percent}%` }}
                      className={`h-full rounded-full bg-gradient-to-r ${cls.accent}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTab === "attendance") {
    const presentCount = students.filter(
      (s) => (attendanceMarks[s.id] ?? "Present") === "Present"
    ).length;
    const lateCount = students.filter(
      (s) => attendanceMarks[s.id] === "Late"
    ).length;
    const absentCount = students.filter(
      (s) => attendanceMarks[s.id] === "Absent"
    ).length;
    const liveRate =
      students.length > 0
        ? Math.round(((presentCount + lateCount * 0.5) / students.length) * 100)
        : 0;

    return (
      <div className="animate-fade-up space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-base-300 bg-base-100 p-4">
            <p className="text-xs opacity-65">Today&apos;s Turnout</p>
            <p className="mt-1 text-2xl font-bold text-indigo-500">
              {liveRate}%
            </p>
          </div>
          <div className="rounded-2xl border border-base-300 bg-base-100 p-4">
            <p className="text-xs opacity-65">Present</p>
            <p className="mt-1 text-2xl font-bold text-emerald-500">
              {presentCount}
            </p>
          </div>
          <div className="rounded-2xl border border-base-300 bg-base-100 p-4">
            <p className="text-xs opacity-65">Late</p>
            <p className="mt-1 text-2xl font-bold text-amber-500">
              {lateCount}
            </p>
          </div>
          <div className="rounded-2xl border border-base-300 bg-base-100 p-4">
            <p className="text-xs opacity-65">Absent</p>
            <p className="mt-1 text-2xl font-bold text-rose-500">
              {absentCount}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h3 className="text-lg font-bold">Interactive Daily Roll Call</h3>
          <p className="mb-5 text-sm opacity-65">
            Click Present, Late, or Absent to update today&apos;s live
            attendance metrics.
          </p>

          <div className="divide-y divide-base-200">
            {students.map((student) => {
              const current = attendanceMarks[student.id] ?? "Present";
              return (
                <div
                  key={student.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-xs opacity-65">
                      {student.rollNo} • {student.className}
                    </p>
                  </div>

                  <div className="join">
                    {(["Present", "Late", "Absent"] as AttendanceMark[]).map(
                      (mark) => {
                        const active = current === mark;
                        const activeClass =
                          mark === "Present"
                            ? "btn-success text-white"
                            : mark === "Late"
                              ? "btn-warning text-white"
                              : "btn-error text-white";
                        return (
                          <button
                            key={mark}
                            type="button"
                            onClick={() => onMarkAttendance(student.id, mark)}
                            className={`btn btn-xs sm:btn-sm join-item ${
                              active ? activeClass : "btn-ghost border-base-300"
                            }`}
                          >
                            {mark}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "exams") {
    const filteredExams = exams.filter(
      (ex) => examFilter === "All" || ex.status === examFilter
    );

    return (
      <div className="animate-fade-up space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <div>
            <h3 className="text-xl font-bold">Examinations Schedule</h3>
            <p className="text-sm opacity-65">
              Filter upcoming tests, grading papers, and completed scores
            </p>
          </div>
          <div className="flex gap-2">
            {["All", "Scheduled", "Grading", "Completed"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setExamFilter(status)}
                className={`btn btn-sm ${
                  examFilter === status ? "btn-primary" : "btn-ghost"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="card-hover rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-indigo-500">
                    {exam.className}
                  </span>
                  <h4 className="mt-1 text-lg font-bold">{exam.title}</h4>
                </div>
                <span
                  className={`badge ${
                    exam.status === "Completed"
                      ? "badge-success"
                      : exam.status === "Grading"
                        ? "badge-warning"
                        : "badge-info"
                  }`}
                >
                  {exam.status}
                </span>
              </div>

              <div className="mt-4 space-y-1 text-sm opacity-75">
                <p>📅 {exam.date} • 🕒 {exam.time}</p>
                <p>📍 {exam.room}</p>
                {exam.avgScore && (
                  <p className="font-semibold text-emerald-500">
                    Class Average: {exam.avgScore}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "fees") {
    const collected = fees
      .filter((f) => f.status === "Paid")
      .reduce((sum, f) => sum + f.amount, 0);
    const pending = fees
      .filter((f) => f.status !== "Paid")
      .reduce((sum, f) => sum + f.amount, 0);

    return (
      <div className="animate-fade-up space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-lg shadow-emerald-500/20">
            <p className="text-sm text-emerald-100">Total Collected</p>
            <p className="mt-2 text-3xl font-bold">
              ₹{collected.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white shadow-lg shadow-amber-500/20">
            <p className="text-sm text-amber-100">Outstanding Dues</p>
            <p className="mt-2 text-3xl font-bold">
              ₹{pending.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-bold">Fee Ledger</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee.id}>
                  <td className="font-semibold">{fee.studentName}</td>
                  <td>{fee.className}</td>
                  <td>₹{fee.amount.toLocaleString("en-IN")}</td>
                  <td>{fee.dueDate}</td>
                  <td>
                    <span
                      className={`badge ${
                        fee.status === "Paid"
                          ? "badge-success"
                          : fee.status === "Overdue"
                            ? "badge-error"
                            : "badge-warning"
                      }`}
                    >
                      {fee.status}
                    </span>
                  </td>
                  <td>
                    {fee.status !== "Paid" ? (
                      <button
                        type="button"
                        onClick={() => onMarkFeePaid(fee.id)}
                        className="btn btn-xs btn-primary"
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-emerald-500">
                        ✓ Receipt Issued
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <h3 className="text-lg font-bold">Institution Profile</h3>
        <p className="mb-5 text-sm opacity-65">
          Update portal branding saved locally in your browser.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveSettings(draftSettings);
          }}
          className="space-y-4"
        >
          <div>
            <label className="label text-xs font-semibold opacity-75">
              Institution Name
            </label>
            <input
              type="text"
              value={draftSettings.institutionName}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  institutionName: e.target.value,
                })
              }
              className="input input-bordered w-full"
              required
            />
          </div>

          <div>
            <label className="label text-xs font-semibold opacity-75">
              Academic Year
            </label>
            <input
              type="text"
              value={draftSettings.academicYear}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  academicYear: e.target.value,
                })
              }
              className="input input-bordered w-full"
              required
            />
          </div>

          <div>
            <label className="label text-xs font-semibold opacity-75">
              Principal Name
            </label>
            <input
              type="text"
              value={draftSettings.principalName}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  principalName: e.target.value,
                })
              }
              className="input input-bordered w-full"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Save Settings
          </button>
        </form>
      </div>

      <div className="space-y-5 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <h3 className="text-lg font-bold">Appearance & Data</h3>

        <div className="flex items-center justify-between rounded-xl bg-base-200/70 p-4">
          <div>
            <p className="font-semibold">Color Theme</p>
            <p className="text-xs opacity-70">
              Currently using {theme === "dark" ? "Dark" : "Light"} mode
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn btn-sm btn-outline"
          >
            {theme === "dark" ? "☀️ Switch to Light" : "🌙 Switch to Dark"}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error/5 p-4">
          <div>
            <p className="font-semibold text-error">Reset Demo Data</p>
            <p className="text-xs opacity-70">
              Restore default students, fees, and attendance
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn btn-sm btn-error text-white"
          >
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
}
