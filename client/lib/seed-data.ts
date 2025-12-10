import { Employee, AttendanceRecord, PayrollRecord, Contract, Advance } from "@shared/api";
import {
  employeeService,
  attendanceService,
  payrollService,
  contractService,
  advanceService,
} from "./firebase-service";

const generateId = () => Math.random().toString(36).substring(2, 15);

const demoEmployees: Omit<Employee, "id">[] = [
  {
    matricule: "EMP001",
    fullName: "Jean Dupont",
    firstName: "Jean",
    lastName: "Dupont",
    dateOfBirth: "1990-05-15",
    cinNumber: "ABC123456",
    cinExpirationDate: "2025-05-15",
    address: "123 Rue de Paris, 75001 Paris",
    email: "jean.dupont@company.com",
    phone: "+33 1 23 45 67 89",
    department: "Engineering",
    contractType: "CDI",
    monthlySalary: 3500,
    dailySalary: 175,
    startDate: "2020-01-15",
    benefits: ["Health Insurance", "Pension", "Transport"],
    deductions: ["Tax", "Social Security"],
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    matricule: "EMP002",
    fullName: "Marie Martin",
    firstName: "Marie",
    lastName: "Martin",
    dateOfBirth: "1992-08-20",
    cinNumber: "DEF789012",
    cinExpirationDate: "2026-08-20",
    address: "456 Avenue Lyon, 75002 Paris",
    email: "marie.martin@company.com",
    phone: "+33 2 34 56 78 90",
    department: "HR",
    contractType: "CDI",
    monthlySalary: 2800,
    dailySalary: 140,
    startDate: "2021-06-01",
    benefits: ["Health Insurance", "Pension"],
    deductions: ["Tax", "Social Security"],
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    matricule: "EMP003",
    fullName: "Pierre Bernard",
    firstName: "Pierre",
    lastName: "Bernard",
    dateOfBirth: "1988-03-10",
    cinNumber: "GHI345678",
    cinExpirationDate: "2024-03-10",
    address: "789 Boulevard Toulouse, 75003 Paris",
    email: "pierre.bernard@company.com",
    phone: "+33 3 45 67 89 01",
    department: "Marketing",
    contractType: "CDI",
    monthlySalary: 3200,
    dailySalary: 160,
    startDate: "2019-09-01",
    benefits: ["Health Insurance", "Pension", "Gym"],
    deductions: ["Tax", "Social Security"],
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    matricule: "EMP004",
    fullName: "Sophie Leclerc",
    firstName: "Sophie",
    lastName: "Leclerc",
    dateOfBirth: "1995-11-25",
    cinNumber: "JKL901234",
    cinExpirationDate: "2027-11-25",
    address: "101 Rue de Marseille, 75004 Paris",
    email: "sophie.leclerc@company.com",
    phone: "+33 4 56 78 90 12",
    department: "Sales",
    contractType: "CDD",
    monthlySalary: 2500,
    dailySalary: 125,
    startDate: "2023-01-15",
    benefits: ["Health Insurance"],
    deductions: ["Tax", "Social Security"],
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const generateContracts = (employeeIds: string[]): Omit<Contract, "id">[] => [
  {
    employeeId: employeeIds[0],
    contractType: "CDI",
    startDate: "2020-01-15",
    salary: 3500,
    position: "Senior Software Engineer",
    department: "Engineering",
    description: "Responsible for backend architecture and development",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    employeeId: employeeIds[1],
    contractType: "CDI",
    startDate: "2021-06-01",
    salary: 2800,
    position: "HR Manager",
    department: "HR",
    description: "Managing recruitment and employee relations",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    employeeId: employeeIds[2],
    contractType: "CDI",
    startDate: "2019-09-01",
    salary: 3200,
    position: "Marketing Manager",
    department: "Marketing",
    description: "Digital marketing and brand management",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    employeeId: employeeIds[3],
    contractType: "CDD",
    startDate: "2023-01-15",
    endDate: "2024-01-15",
    salary: 2500,
    position: "Sales Representative",
    department: "Sales",
    description: "Sales support for Q1-Q4 2023",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const generateAdvances = (employeeIds: string[]): Omit<Advance, "id">[] => [
  {
    employeeId: employeeIds[0],
    amount: 1000,
    requestDate: "2024-01-10",
    approvalDate: "2024-01-12",
    deductionStartDate: "2024-02-01",
    deductionEndDate: "2024-04-01",
    monthlyDeduction: 333.33,
    reason: "Medical expenses",
    status: "approved",
    notes: "Approved by manager",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    employeeId: employeeIds[1],
    amount: 500,
    requestDate: "2024-01-15",
    approvalDate: "2024-01-17",
    deductionStartDate: "2024-02-01",
    deductionEndDate: "2024-03-01",
    monthlyDeduction: 500,
    reason: "Personal loan",
    status: "approved",
    notes: "Approved by HR",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    employeeId: employeeIds[2],
    amount: 2000,
    requestDate: "2024-01-20",
    requestDate: "2024-01-20",
    status: "pending",
    notes: "Awaiting manager approval",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as any,
  {
    employeeId: employeeIds[3],
    amount: 750,
    requestDate: "2024-01-25",
    reason: "Education",
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const generateAttendance = (
  employeeIds: string[]
): Omit<AttendanceRecord, "id">[] => {
  const records: Omit<AttendanceRecord, "id">[] = [];
  const today = new Date();

  for (let i = 0; i < 20; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    for (const employeeId of employeeIds) {
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      if (isWeekend) continue;

      records.push({
        employeeId,
        date: date.toISOString().split("T")[0],
        entryTime: "08:30",
        exitTime: "17:30",
        breaks: 60,
        totalHours: 8,
        overtime: 0,
        status: "present",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  return records;
};

const generatePayroll = (employeeIds: string[]): Omit<PayrollRecord, "id">[] => [
  {
    employeeId: employeeIds[0],
    periodStart: "2024-01-01",
    periodEnd: "2024-01-31",
    baseSalary: 3500,
    overtime: 10,
    overtimeAmount: 175,
    bonuses: 200,
    deductions: 850,
    netSalary: 3025,
    status: "paid",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    employeeId: employeeIds[1],
    periodStart: "2024-01-01",
    periodEnd: "2024-01-31",
    baseSalary: 2800,
    overtime: 0,
    overtimeAmount: 0,
    bonuses: 100,
    deductions: 680,
    netSalary: 2220,
    status: "paid",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const seedDatabase = async () => {
  try {
    console.log("Starting database seeding...");

    // Seed Employees
    console.log("Seeding employees...");
    const employeeIds: string[] = [];
    for (const emp of demoEmployees) {
      const id = await employeeService.create(emp);
      employeeIds.push(id);
    }
    console.log(`✓ Created ${employeeIds.length} employees`);

    // Seed Contracts
    console.log("Seeding contracts...");
    const contracts = generateContracts(employeeIds);
    for (const contract of contracts) {
      await contractService.create(contract);
    }
    console.log(`✓ Created ${contracts.length} contracts`);

    // Seed Advances
    console.log("Seeding advances...");
    const advances = generateAdvances(employeeIds);
    for (const advance of advances) {
      await advanceService.create(advance);
    }
    console.log(`✓ Created ${advances.length} advances`);

    // Seed Attendance
    console.log("Seeding attendance records...");
    const attendance = generateAttendance(employeeIds);
    for (const record of attendance) {
      await attendanceService.create(record);
    }
    console.log(`✓ Created ${attendance.length} attendance records`);

    // Seed Payroll
    console.log("Seeding payroll records...");
    const payroll = generatePayroll(employeeIds);
    for (const record of payroll) {
      await payrollService.create(record);
    }
    console.log(`✓ Created ${payroll.length} payroll records`);

    console.log("✓ Database seeding completed successfully!");
    return true;
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
};
