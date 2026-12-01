export type NavTab =
  | "dashboard"
  | "students"
  | "teachers"
  | "classes"
  | "attendance"
  | "exams"
  | "fees"
  | "settings";

export type StudentStatus = "Active" | "Pending";
export type AttendanceMark = "Present" | "Absent" | "Late";
export type FeeStatus = "Paid" | "Pending" | "Overdue";

export interface Student {
  id: number;
  rollNo: string;
  name: string;
  className: string;
  email: string;
  phone: string;
  status: StudentStatus;
  attendance: number;
  feeStatus: FeeStatus;
  joinedDate: string;
}

export type StudentFormData = {
  name: string;
  className: string;
  email: string;
  phone: string;
  status: StudentStatus;
  attendance: number;
  feeStatus: FeeStatus;
};

export interface Teacher {
  id: number;
  name: string;
  subject: string;
  department: string;
  email: string;
  experience: string;
  classesCount: number;
  available: boolean;
}

export interface CourseClass {
  id: number;
  name: string;
  section: string;
  room: string;
  teacher: string;
  schedule: string;
  capacity: number;
  enrolled: number;
  accent: string;
}

export interface ExamRecord {
  id: number;
  title: string;
  className: string;
  subject: string;
  date: string;
  time: string;
  room: string;
  status: "Scheduled" | "Completed" | "Grading";
  avgScore?: string;
}

export interface FeeRecord {
  id: number;
  studentId: number;
  studentName: string;
  className: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
}

export interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

export interface InstitutionSettings {
  institutionName: string;
  academicYear: string;
  principalName: string;
  contactEmail: string;
}
