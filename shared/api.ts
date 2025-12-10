/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * Employee entity
 */
export interface Employee {
  id: string;
  matricule: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  cinNumber?: string;
  cinExpirationDate?: string;
  address?: string;
  email: string;
  phone?: string;
  department: string;
  contractType: "CDI" | "CDD" | "Stage" | "Freelance";
  dailySalary?: number;
  monthlySalary: number;
  startDate: string;
  endDate?: string;
  benefits: string[];
  deductions: string[];
  status: "active" | "inactive" | "on-leave";
  createdAt: string;
  updatedAt: string;
}

/**
 * Attendance record
 */
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  entryTime: string;
  exitTime: string;
  breaks: number; // in minutes
  totalHours: number;
  overtime: number;
  status: "present" | "absent" | "late" | "half-day";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Payroll record
 */
export interface PayrollRecord {
  id: string;
  employeeId: string;
  periodStart: string;
  periodEnd: string;
  baseSalary: number;
  overtime: number;
  overtimeAmount: number;
  bonuses: number;
  deductions: number;
  netSalary: number;
  status: "draft" | "approved" | "paid";
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Contract record
 */
export interface Contract {
  id: string;
  employeeId: string;
  contractType: "CDI" | "CDD" | "Stage" | "Freelance";
  startDate: string;
  endDate?: string;
  salary: number;
  position: string;
  department: string;
  description?: string;
  status: "active" | "terminated" | "suspended";
  createdAt: string;
  updatedAt: string;
}

/**
 * Advance record (Avance)
 */
export interface Advance {
  id: string;
  employeeId: string;
  amount: number;
  requestDate: string;
  approvalDate?: string;
  deductionStartDate?: string;
  deductionEndDate?: string;
  monthlyDeduction: number;
  reason?: string;
  status: "pending" | "approved" | "rejected" | "completed";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * User authentication
 */
export interface User {
  id: string;
  email: string;
  displayName: string;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
}
