"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import DashboardCharts from "./components/DashboardCharts";
import ModulesView from "./components/ModulesView";
import Sidebar from "./components/Sidebar";
import {
  DeleteConfirmModal,
  StudentFormModal,
  StudentProfileModal,
} from "./components/StudentModals";
import {
  DEFAULT_SETTINGS,
  INITIAL_CLASSES,
  INITIAL_EXAMS,
  INITIAL_FEES,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
} from "./data/initialData";
import type {
  AttendanceMark,
  FeeRecord,
  InstitutionSettings,
  NavTab,
  Student,
  StudentFormData,
  Teacher,
  ToastMessage,
} from "./types/edumanage";

const STORAGE_KEY = "edumanage_state_v2";

const EMPTY_FORM: StudentFormData = {
  name: "",
  className: "",
  email: "",
  phone: "",
  status: "Active",
  attendance: 90,
  feeStatus: "Paid",
};

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard Overview",
    subtitle: "Real-time campus insights, attendance pulse, and student activity",
  },
  students: {
    title: "Student Directory",
    subtitle: "Search, filter, sort, export, and manage enrolled students",
  },
  teachers: {
    title: "Faculty & Staff",
    subtitle: "Manage instructors, subjects, and campus availability",
  },
  classes: {
    title: "Classes & Batches",
    subtitle: "Monitor classroom schedules and batch capacities",
  },
  attendance: {
    title: "Daily Attendance",
    subtitle: "Interactive roll call with instant turnout analytics",
  },
  exams: {
    title: "Examinations",
    subtitle: "Track upcoming assessments, grading, and average scores",
  },
  fees: {
    title: "Fee Management",
    subtitle: "Monitor fee collections, pending invoices, and receipts",
  },
  settings: {
    title: "Portal Settings",
    subtitle: "Customize institution profile, theme, and local storage",
  },
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hydrated, setHydrated] = useState(false);

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [fees, setFees] = useState<FeeRecord[]>(INITIAL_FEES);
  const [attendanceMarks, setAttendanceMarks] = useState<
    Record<number, AttendanceMark>
  >({});
  const [settings, setSettings] =
    useState<InstitutionSettings>(DEFAULT_SETTINGS);

  // Student filters & sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterClass, setFilterClass] = useState("All");
  const [sortBy, setSortBy] = useState<"recent" | "name" | "attendance">(
    "recent"
  );

  // Modals & Popovers
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<StudentFormData>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (
    text: string,
    type: ToastMessage["type"] = "success"
  ) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Load persisted state after mount to prevent SSR hydration mismatch
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          students: Student[];
          teachers: Teacher[];
          fees: FeeRecord[];
          attendanceMarks: Record<number, AttendanceMark>;
          settings: InstitutionSettings;
          theme: "light" | "dark";
        }>;
        if (Array.isArray(parsed.students)) setStudents(parsed.students);
        if (Array.isArray(parsed.teachers)) setTeachers(parsed.teachers);
        if (Array.isArray(parsed.fees)) setFees(parsed.fees);
        if (parsed.attendanceMarks) setAttendanceMarks(parsed.attendanceMarks);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.theme === "dark" || parsed.theme === "light") {
          setTheme(parsed.theme);
        }
      }
    } catch {
      // Ignore malformed localStorage data
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist state & sync DaisyUI theme attribute
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          students,
          teachers,
          fees,
          attendanceMarks,
          settings,
          theme,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hydrated,
    students,
    teachers,
    fees,
    attendanceMarks,
    settings,
    theme,
  ]);

  const uniqueClasses = useMemo(
    () => Array.from(new Set(students.map((s) => s.className))).sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const list = students.filter((student) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        student.name.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.rollNo.toLowerCase().includes(q);
      const matchesStatus =
        filterStatus === "All" || student.status === filterStatus;
      const matchesClass =
        filterClass === "All" || student.className === filterClass;
      return matchesSearch && matchesStatus && matchesClass;
    });

    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "attendance") {
      return [...list].sort((a, b) => b.attendance - a.attendance);
    }
    return list;
  }, [students, searchTerm, filterStatus, filterClass, sortBy]);

  const pendingFeesCount = useMemo(
    () => fees.filter((f) => f.status !== "Paid").length,
    [fees]
  );

  const avgAttendance = useMemo(() => {
    if (students.length === 0) return 0;
    return Math.round(
      students.reduce((sum, s) => sum + s.attendance, 0) / students.length
    );
  }, [students]);

  const openAddForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  };

  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    setFormData({
      name: student.name,
      className: student.className,
      email: student.email,
      phone: student.phone,
      status: student.status,
      attendance: student.attendance,
      feeStatus: student.feeStatus,
    });
    setFormError("");
    setShowForm(true);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanEmail = formData.email.trim().toLowerCase();
    const emailExists = students.some(
      (student) =>
        student.email.toLowerCase() === cleanEmail && student.id !== editingId
    );

    if (emailExists) {
      setFormError("A student with this email address is already registered.");
      return;
    }

    const cleanData: StudentFormData = {
      ...formData,
      name: formData.name.trim(),
      className: formData.className.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
    };

    if (editingId !== null) {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === editingId ? { ...student, ...cleanData } : student
        )
      );
      pushToast(`Updated ${cleanData.name}'s profile.`);
    } else {
      const nextRoll = `EDU-${101 + students.length}`;
      const newStudent: Student = {
        id: Date.now(),
        rollNo: nextRoll,
        joinedDate: new Date().toISOString().slice(0, 10),
        ...cleanData,
      };
      setStudents((prev) => [newStudent, ...prev]);
      pushToast(`Enrolled ${cleanData.name} (${nextRoll}).`);
    }

    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  };

  const handleConfirmDelete = () => {
    if (!deletingStudent) return;
    setStudents((prev) => prev.filter((s) => s.id !== deletingStudent.id));
    pushToast(`Removed ${deletingStudent.name} from directory.`, "info");
    setDeletingStudent(null);
  };

  const handleToggleStudentStatus = (id: number) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === id
          ? {
              ...student,
              status: student.status === "Active" ? "Pending" : "Active",
            }
          : student
      )
    );
    setViewingStudent((prev) =>
      prev && prev.id === id
        ? {
            ...prev,
            status: prev.status === "Active" ? "Pending" : "Active",
          }
        : prev
    );
    pushToast("Student status updated.", "info");
  };

  const handleExportCsv = () => {
    const header = [
      "Roll No",
      "Name",
      "Class",
      "Email",
      "Phone",
      "Status",
      "Attendance %",
      "Fee Status",
    ];
    const rows = filteredStudents.map((s) => [
      s.rollNo,
      s.name,
      s.className,
      s.email,
      s.phone,
      s.status,
      String(s.attendance),
      s.feeStatus,
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "edumanage-students.csv";
    link.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported ${filteredStudents.length} student record(s) to CSV.`);
  };

  const handleToggleTeacherAvailability = (id: number) => {
    setTeachers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, available: !t.available } : t))
    );
    pushToast("Faculty availability updated.", "info");
  };

  const handleMarkAttendance = (studentId: number, mark: AttendanceMark) => {
    setAttendanceMarks((prev) => ({ ...prev, [studentId]: mark }));
  };

  const handleMarkFeePaid = (feeId: number) => {
    const target = fees.find((f) => f.id === feeId);
    setFees((prev) =>
      prev.map((f) => (f.id === feeId ? { ...f, status: "Paid" } : f))
    );
    if (target) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === target.studentId ? { ...s, feeStatus: "Paid" } : s
        )
      );
    }
    pushToast("Fee payment recorded and receipt generated.");
  };

  const handleSaveSettings = (next: InstitutionSettings) => {
    setSettings(next);
    pushToast("Institution settings saved.");
  };

  const handleResetDemoData = () => {
    setStudents(INITIAL_STUDENTS);
    setTeachers(INITIAL_TEACHERS);
    setFees(INITIAL_FEES);
    setAttendanceMarks({});
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(STORAGE_KEY);
    pushToast("Demo data restored to defaults.", "info");
  };

  const stats = [
    {
      title: "Total Students",
      value: students.length,
      trend: `${students.filter((s) => s.status === "Active").length} active`,
      icon: "🎓",
      gradient: "from-indigo-500 to-blue-500",
      targetTab: "students" as NavTab,
    },
    {
      title: "Faculty Members",
      value: teachers.length,
      trend: `${teachers.filter((t) => t.available).length} on campus`,
      icon: "👨‍🏫",
      gradient: "from-violet-500 to-purple-500",
      targetTab: "teachers" as NavTab,
    },
    {
      title: "Active Batches",
      value: INITIAL_CLASSES.length,
      trend: "4 classrooms",
      icon: "🏫",
      gradient: "from-amber-500 to-orange-500",
      targetTab: "classes" as NavTab,
    },
    {
      title: "Avg Attendance",
      value: `${avgAttendance}%`,
      trend: "+2.4% this week",
      icon: "📊",
      gradient: "from-emerald-500 to-teal-500",
      targetTab: "attendance" as NavTab,
    },
  ];

  const notifications = [
    ...students
      .filter((s) => s.status === "Pending")
      .map((s) => `${s.name} (${s.className}) awaits profile approval.`),
    ...fees
      .filter((f) => f.status !== "Paid")
      .map(
        (f) =>
          `${f.studentName}: ₹${f.amount.toLocaleString("en-IN")} fee is ${f.status.toLowerCase()}.`
      ),
  ];

  const renderStudentTable = (limitRows?: number) => {
    const displayed = limitRows
      ? filteredStudents.slice(0, limitRows)
      : filteredStudents;

    return (
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">
              {limitRows ? "Recent Students" : "Student Management"}
            </h3>
            <p className="text-sm opacity-65">
              Click any student name to view profile or toggle status
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-primary badge-lg">
              {filteredStudents.length} Shown
            </span>
            {!limitRows && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="btn btn-sm btn-outline"
              >
                ⬇ Export CSV
              </button>
            )}
            {limitRows && (
              <button
                type="button"
                onClick={() => setActiveTab("students")}
                className="btn btn-sm btn-ghost text-indigo-500"
              >
                Open Full Directory →
              </button>
            )}
          </div>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            type="text"
            placeholder="🔍 Search name, roll no, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input input-bordered w-full md:col-span-2"
          />

          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="select select-bordered w-full"
          >
            <option value="All">All Classes</option>
            {uniqueClasses.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="select select-bordered w-full"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "recent" | "name" | "attendance")
              }
              className="select select-bordered w-full"
              aria-label="Sort students"
            >
              <option value="recent">Recent</option>
              <option value="name">Name A–Z</option>
              <option value="attendance">Attendance</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Attendance</th>
                <th>Fee</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.length > 0 ? (
                displayed.map((student) => {
                  const initials = student.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-base-200/60"
                    >
                      <td>
                        <button
                          type="button"
                          onClick={() => setViewingStudent(student)}
                          className="flex items-center gap-3 text-left"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">
                            {initials}
                          </div>
                          <div>
                            <p className="font-semibold hover:text-indigo-500">
                              {student.name}
                            </p>
                            <p className="text-xs opacity-60">
                              {student.rollNo} • {student.email}
                            </p>
                          </div>
                        </button>
                      </td>

                      <td>
                        <span className="badge badge-ghost badge-sm">
                          {student.className}
                        </span>
                      </td>

                      <td>
                        <div className="flex items-center gap-2">
                          <progress
                            className="progress progress-primary w-16"
                            value={student.attendance}
                            max={100}
                          />
                          <span className="text-xs font-semibold">
                            {student.attendance}%
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`badge badge-sm ${
                            student.feeStatus === "Paid"
                              ? "badge-success badge-outline"
                              : student.feeStatus === "Overdue"
                                ? "badge-error badge-outline"
                                : "badge-warning badge-outline"
                          }`}
                        >
                          {student.feeStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleStudentStatus(student.id)}
                          title="Click to toggle status"
                          className={`badge cursor-pointer border-none ${
                            student.status === "Active"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {student.status}
                        </button>
                      </td>

                      <td>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingStudent(student)}
                            className="btn btn-ghost btn-xs"
                            title="View Profile"
                          >
                            👁️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(student)}
                            className="btn btn-info btn-xs text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingStudent(student)}
                            className="btn btn-error btn-xs text-white"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center opacity-65">
                    No matching students found. Try clearing filters or add a
                    new student.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const currentHeading = TAB_TITLES[activeTab];

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-base-200 text-base-content transition-colors duration-300 lg:flex"
    >
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        institutionName={settings.institutionName}
        academicYear={settings.academicYear}
        studentCount={students.length}
        pendingFeesCount={pendingFeesCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Glassmorphic Top Navbar */}
        <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/80 px-5 py-4 backdrop-blur-md lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="btn btn-ghost btn-sm btn-square lg:hidden"
                aria-label="Open navigation menu"
              >
                ☰
              </button>
              <div>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                  {currentHeading.title}
                </h2>
                <p className="text-xs opacity-65 sm:text-sm">
                  {currentHeading.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setTheme((prev) => (prev === "light" ? "dark" : "light"))
                }
                className="btn btn-ghost btn-sm btn-circle border border-base-300"
                title="Toggle light/dark theme"
                aria-label="Toggle theme"
              >
                {theme === "light" ? "🌙" : "☀️"}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications((prev) => !prev)}
                  className="btn btn-ghost btn-sm btn-circle border border-base-300"
                  aria-label="Notifications"
                >
                  🔔
                  {notifications.length > 0 && (
                    <span className="badge badge-error badge-xs absolute -top-1 -right-1">
                      {notifications.length}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="animate-scale-pop absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-bold">Alerts</span>
                      <button
                        type="button"
                        onClick={() => setShowNotifications(false)}
                        className="text-xs opacity-60 hover:opacity-100"
                      >
                        Close
                      </button>
                    </div>
                    {notifications.length > 0 ? (
                      <ul className="space-y-2 text-xs">
                        {notifications.map((note, idx) => (
                          <li
                            key={idx}
                            className="rounded-xl bg-base-200/80 p-2.5"
                          >
                            {note}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs opacity-65">
                        All caught up! No pending alerts.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={openAddForm}
                className="btn btn-sm sm:btn-md border-none bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25 hover:brightness-110"
              >
                + Add Student
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 space-y-6 p-5 lg:p-8">
          {activeTab === "dashboard" && (
            <div className="animate-fade-up space-y-6">
              {/* Interactive KPI Cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setActiveTab(item.targetTab)}
                    className="card-hover rounded-2xl border border-base-300 bg-base-100 p-5 text-left shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-medium opacity-65">
                          {item.title}
                        </p>
                        <h3 className="mt-2 text-3xl font-bold">
                          {item.value}
                        </h3>
                        <p className="mt-2 text-xs font-semibold text-indigo-500">
                          {item.trend} →
                        </p>
                      </div>
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} text-2xl text-white shadow-md`}
                      >
                        {item.icon}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <DashboardCharts
                students={students}
                classes={INITIAL_CLASSES}
                onNavigate={(tab) => setActiveTab(tab)}
              />

              {renderStudentTable(5)}
            </div>
          )}

          {activeTab === "students" && (
            <div className="animate-fade-up">{renderStudentTable()}</div>
          )}

          {activeTab !== "dashboard" && activeTab !== "students" && (
            <ModulesView
              key={`${settings.institutionName}-${settings.academicYear}-${settings.principalName}`}
              activeTab={activeTab}
              students={students}
              teachers={teachers}
              classes={INITIAL_CLASSES}
              exams={INITIAL_EXAMS}
              fees={fees}
              attendanceMarks={attendanceMarks}
              settings={settings}
              theme={theme}
              onToggleTeacherAvailability={handleToggleTeacherAvailability}
              onMarkAttendance={handleMarkAttendance}
              onMarkFeePaid={handleMarkFeePaid}
              onSaveSettings={handleSaveSettings}
              onToggleTheme={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>

        <footer className="border-t border-base-300 px-6 py-4 text-center text-xs opacity-65">
          © 2026 {settings.institutionName} • Principal:{" "}
          {settings.principalName}
        </footer>
      </div>

      {/* Modals */}
      <StudentFormModal
        open={showForm}
        editingStudent={editingId !== null}
        formData={formData}
        formError={formError}
        onChange={handleChange}
        onAttendanceSlider={(val) =>
          setFormData((prev) => ({ ...prev, attendance: val }))
        }
        onSubmit={handleSubmit}
        onClose={() => setShowForm(false)}
      />

      <StudentProfileModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStudentStatus}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Stack */}
      <div className="fixed right-5 bottom-5 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-toast-in rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
              toast.type === "error"
                ? "bg-rose-600"
                : toast.type === "info"
                  ? "bg-slate-800"
                  : "bg-emerald-600"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
