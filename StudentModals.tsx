"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { Student, StudentFormData } from "../types/edumanage";

interface StudentFormModalProps {
  open: boolean;
  editingStudent: boolean;
  formData: StudentFormData;
  formError: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onAttendanceSlider: (value: number) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}

export function StudentFormModal({
  open,
  editingStudent,
  formData,
  formError,
  onChange,
  onAttendanceSlider,
  onSubmit,
  onClose,
}: StudentFormModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="animate-scale-pop w-full max-w-xl rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">
              {editingStudent ? "Edit Student Profile" : "Enroll New Student"}
            </h3>
            <p className="text-sm opacity-65">
              Fill in student academic and contact details below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {formError && (
          <div className="alert alert-error mb-4 py-2.5 text-sm">
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="label text-xs font-semibold opacity-75">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Aarav Kulkarni"
                value={formData.name}
                onChange={onChange}
                className="input input-bordered w-full"
                required
              />
            </div>

            <div>
              <label className="label text-xs font-semibold opacity-75">
                Class / Batch
              </label>
              <input
                type="text"
                name="className"
                list="class-suggestions"
                placeholder="e.g. 12th Science"
                value={formData.className}
                onChange={onChange}
                className="input input-bordered w-full"
                required
              />
              <datalist id="class-suggestions">
                <option value="12th Science" />
                <option value="11th Science" />
                <option value="11th Commerce" />
                <option value="12th Arts" />
                <option value="10th Foundation" />
              </datalist>
            </div>

            <div>
              <label className="label text-xs font-semibold opacity-75">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                placeholder="student@edumanage.in"
                value={formData.email}
                onChange={onChange}
                className="input input-bordered w-full"
                required
              />
            </div>

            <div>
              <label className="label text-xs font-semibold opacity-75">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                placeholder="+91 98230 00000"
                value={formData.phone}
                onChange={onChange}
                className="input input-bordered w-full"
                required
              />
            </div>

            <div>
              <label className="label text-xs font-semibold opacity-75">
                Enrollment Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={onChange}
                className="select select-bordered w-full"
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div>
              <label className="label text-xs font-semibold opacity-75">
                Fee Status
              </label>
              <select
                name="feeStatus"
                value={formData.feeStatus}
                onChange={onChange}
                className="select select-bordered w-full"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl bg-base-200/70 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span>Attendance Percentage</span>
              <span className="text-indigo-500">{formData.attendance}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={formData.attendance}
              onChange={(e) => onAttendanceSlider(Number(e.target.value))}
              className="range range-primary range-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost">
              Cancel
            </button>
            <button
              type="submit"
              className="btn border-none bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25"
            >
              {editingStudent ? "Save Changes" : "Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface StudentProfileModalProps {
  student: Student | null;
  onClose: () => void;
  onEdit: (student: Student) => void;
  onToggleStatus: (id: number) => void;
}

export function StudentProfileModal({
  student,
  onClose,
  onEdit,
  onToggleStatus,
}: StudentProfileModalProps) {
  if (!student) return null;

  const initials = student.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="animate-scale-pop w-full max-w-md overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl">
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold backdrop-blur-xs">
                {initials}
              </div>
              <div>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium">
                  {student.rollNo}
                </span>
                <h3 className="mt-1 text-xl font-bold">{student.name}</h3>
                <p className="text-sm text-indigo-100">{student.className}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-circle btn-ghost text-white"
              aria-label="Close profile"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-base-200/70 p-3">
              <p className="text-xs opacity-60">Status</p>
              <p className="mt-1 font-semibold">{student.status}</p>
            </div>
            <div className="rounded-xl bg-base-200/70 p-3">
              <p className="text-xs opacity-60">Fee Status</p>
              <p className="mt-1 font-semibold">{student.feeStatus}</p>
            </div>
            <div className="rounded-xl bg-base-200/70 p-3">
              <p className="text-xs opacity-60">Attendance</p>
              <p className="mt-1 font-semibold text-indigo-500">
                {student.attendance}%
              </p>
            </div>
            <div className="rounded-xl bg-base-200/70 p-3">
              <p className="text-xs opacity-60">Joined</p>
              <p className="mt-1 font-semibold">{student.joinedDate}</p>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-base-300 p-3.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="opacity-65">Email</span>
              <span className="font-medium truncate">{student.email}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="opacity-65">Phone</span>
              <span className="font-medium">{student.phone}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToggleStatus(student.id)}
              className="btn btn-sm btn-outline"
            >
              Switch to {student.status === "Active" ? "Pending" : "Active"}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(student);
              }}
              className="btn btn-sm btn-primary"
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DeleteConfirmModalProps {
  student: Student | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  student,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="animate-scale-pop w-full max-w-sm rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-error/15 text-2xl">
          🗑️
        </div>
        <h3 className="text-lg font-bold">Remove Student?</h3>
        <p className="mt-1.5 text-sm opacity-75">
          Are you sure you want to remove{" "}
          <span className="font-semibold">{student.name}</span> ({student.rollNo}
          )? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" onClick={onCancel} className="btn btn-sm btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn btn-sm btn-error text-white"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}
