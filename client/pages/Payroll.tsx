import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Download, Search, Calendar } from "lucide-react";
import { Employee, AttendanceRecord, PayrollRecord } from "@shared/api";
import { employeeService, attendanceService, payrollService } from "@/lib/firebase-service";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function PayrollPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [empData, attData] = await Promise.all([
        employeeService.getAll(),
        attendanceService.getAll(),
      ]);
      setEmployees(empData);
      setAttendance(attData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.matricule.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getEmployeeDailyRecords = () => {
    if (!selectedEmployee) return [];

    const [year, month] = selectedMonth.split("-");
    const monthStart = new Date(`${year}-${month}-01`);
    const monthEnd = new Date(parseInt(year), parseInt(month), 0);

    return attendance
      .filter(
        (rec) =>
          rec.employeeId === selectedEmployee.id &&
          rec.date >= monthStart.toISOString().split("T")[0] &&
          rec.date <= monthEnd.toISOString().split("T")[0]
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  };

  const calculateDailyEarnings = (record: AttendanceRecord) => {
    const hourlyRate = selectedEmployee!.dailySalary / 8; // Assuming 8-hour workday
    return record.totalHours * hourlyRate;
  };

  const dailyRecords = getEmployeeDailyRecords();
  const totalEarnings = dailyRecords.reduce(
    (sum, rec) => sum + calculateDailyEarnings(rec),
    0
  );
  const totalOvertimeEarnings = dailyRecords.reduce(
    (sum, rec) => sum + rec.overtime * (selectedEmployee!.dailySalary / 8 * 1.5),
    0
  );
  const estimatedDeductions = totalEarnings * 0.15; // 15% estimated deduction
  const netEarnings = totalEarnings + totalOvertimeEarnings - estimatedDeductions;

  const generatePDF = () => {
    if (!selectedEmployee) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 10;

    // Company Header with Logo
    const logoSize = 15;
    const logoText = "HR";
    doc.setFillColor(59, 130, 246); // Blue color
    doc.rect(10, yPosition, logoSize, logoSize, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.text(logoText, 10 + logoSize / 2, yPosition + logoSize / 2 + 2, {
      align: "center",
    });
    doc.setTextColor(0, 0, 0);

    // Company Name and Title
    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text("HR MANAGEMENT SYSTEM", 30, yPosition + 5);
    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    doc.text("Payroll Sheet", 30, yPosition + 12);

    yPosition += 25;

    // Employee Information Section
    doc.setFontSize(11);
    doc.setFont(undefined, "bold");
    doc.text("EMPLOYEE INFORMATION", 10, yPosition);

    yPosition += 8;
    doc.setFontSize(9);
    doc.setFont(undefined, "normal");

    const employeeInfoLines = [
      [`Employee Name: ${selectedEmployee.fullName}`, `ID: ${selectedEmployee.matricule}`],
      [
        `Department: ${selectedEmployee.department}`,
        `Position: ${selectedEmployee.contractType}`,
      ],
      [
        `Email: ${selectedEmployee.email}`,
        `Phone: ${selectedEmployee.phone || "N/A"}`,
      ],
      [`Address: ${selectedEmployee.address || "N/A"}`, ``],
      [
        `Monthly Salary: $${selectedEmployee.monthlySalary.toLocaleString()}`,
        `Daily Salary: $${selectedEmployee.dailySalary.toLocaleString()}`,
      ],
    ];

    employeeInfoLines.forEach((line) => {
      if (line[0]) {
        doc.text(line[0], 10, yPosition);
        if (line[1]) {
          doc.text(line[1], pageWidth / 2, yPosition);
        }
        yPosition += 5;
      }
    });

    yPosition += 5;

    // Payroll Period
    doc.setFont(undefined, "bold");
    doc.text(`Payroll Period: ${selectedMonth}`, 10, yPosition);
    yPosition += 8;

    // Daily Breakdown Table
    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.text("DAILY BREAKDOWN", 10, yPosition);
    yPosition += 6;

    const tableData: any[] = [];
    dailyRecords.forEach((record) => {
      const dayOfMonth = new Date(record.date).getDate();
      const hourlyRate = selectedEmployee!.dailySalary / 8;
      const dailyEarnings = calculateDailyEarnings(record);
      const overtimeEarnings = record.overtime * hourlyRate * 1.5;
      const deductions = (dailyEarnings + overtimeEarnings) * 0.15;

      tableData.push([
        dayOfMonth.toString(),
        record.totalHours.toString(),
        `$${hourlyRate.toFixed(2)}`,
        `$${dailyEarnings.toFixed(2)}`,
        record.overtime > 0 ? `$${overtimeEarnings.toFixed(2)}` : "$0.00",
        `$${deductions.toFixed(2)}`,
        `$${(dailyEarnings + overtimeEarnings - deductions).toFixed(2)}`,
      ]);
    });

    autoTable(doc, {
      startY: yPosition,
      head: [
        [
          "Day",
          "Hours",
          "Hourly Rate",
          "Daily Earnings",
          "Overtime Earnings",
          "Deductions",
          "Net Daily",
        ],
      ],
      body: tableData,
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    // Summary Section
    doc.setFont(undefined, "bold");
    doc.setFontSize(10);
    doc.text("SUMMARY", 10, yPosition);
    yPosition += 6;

    doc.setFont(undefined, "normal");
    doc.setFontSize(9);

    const summaryLines = [
      [`Total Regular Earnings: `, `$${totalEarnings.toFixed(2)}`],
      [`Total Overtime Earnings: `, `$${totalOvertimeEarnings.toFixed(2)}`],
      [`Total Deductions (15%): `, `$${estimatedDeductions.toFixed(2)}`],
      [`NET SALARY: `, `$${netEarnings.toFixed(2)}`],
    ];

    summaryLines.forEach(([label, value], index) => {
      if (index === summaryLines.length - 1) {
        doc.setFont(undefined, "bold");
        doc.setFontSize(10);
      }
      const x = 130;
      doc.text(label, 10, yPosition);
      doc.text(value, x, yPosition, { align: "right" });
      yPosition += 5;
    });

    yPosition += 10;

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(
      `Generated on: ${new Date().toLocaleString()}`,
      10,
      pageHeight - 10
    );
    doc.text(
      "This is an automatically generated payroll sheet.",
      10,
      pageHeight - 5
    );

    // Save PDF
    doc.save(
      `payroll_${selectedEmployee.matricule}_${selectedMonth}.pdf`
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading payroll data...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payroll Sheet Generator</h1>
          <p className="text-gray-600 mt-1">Generate and download individual employee payroll sheets</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Employee Selector Section */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Employee</h2>

              {/* Search */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Search
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Month Selector */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Select Month
                </label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Employee List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredEmployees.length === 0 ? (
                  <p className="text-sm text-gray-600 text-center py-4">
                    No employees found
                  </p>
                ) : (
                  filteredEmployees.map((emp) => (
                    <button
                      key={emp.id}
                      onClick={() => setSelectedEmployee(emp)}
                      className={`w-full text-left p-3 rounded-lg border transition ${
                        selectedEmployee?.id === emp.id
                          ? "bg-primary/10 border-primary"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <p className="font-medium text-gray-900">{emp.fullName}</p>
                      <p className="text-xs text-gray-600">{emp.matricule}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Payroll Sheet Preview Section */}
          <div className="lg:col-span-2">
            {selectedEmployee ? (
              <div className="bg-white rounded-lg border border-gray-200 p-8 space-y-6">
                {/* Header with Logo */}
                <div className="flex items-start gap-4 border-b border-gray-200 pb-6">
                  <div className="w-12 h-12 bg-primary rounded flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-lg">HR</span>
                  </div>
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gray-900">
                      HR Management System
                    </h1>
                    <p className="text-gray-600">Payroll Sheet</p>
                  </div>
                </div>

                {/* Employee Information */}
                <div className="grid sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-600 font-semibold">EMPLOYEE NAME</p>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedEmployee.fullName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-semibold">ID</p>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedEmployee.matricule}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-semibold">DEPARTMENT</p>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedEmployee.department}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-semibold">DAILY SALARY</p>
                    <p className="text-sm font-medium text-gray-900">
                      ${selectedEmployee.dailySalary.toLocaleString()}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-600 font-semibold">ADDRESS</p>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedEmployee.address || "N/A"}
                    </p>
                  </div>
                </div>

                {/* Daily Records Table */}
                {dailyRecords.length > 0 ? (
                  <>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Daily Breakdown - {selectedMonth}
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-100 border border-gray-200">
                              <th className="px-3 py-2 text-left font-semibold text-gray-900">
                                Day
                              </th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-900">
                                Hours
                              </th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-900">
                                Rate
                              </th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-900">
                                Earnings
                              </th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-900">
                                Overtime
                              </th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-900">
                                Deductions
                              </th>
                              <th className="px-3 py-2 text-right font-semibold text-gray-900">
                                Net
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {dailyRecords.map((record, idx) => {
                              const hourlyRate = selectedEmployee.dailySalary / 8;
                              const dailyEarnings = calculateDailyEarnings(record);
                              const overtimeEarnings =
                                record.overtime * hourlyRate * 1.5;
                              const deductions =
                                (dailyEarnings + overtimeEarnings) * 0.15;
                              const dayOfMonth = new Date(record.date).getDate();

                              return (
                                <tr
                                  key={idx}
                                  className="border-b border-gray-200 hover:bg-gray-50"
                                >
                                  <td className="px-3 py-2 text-gray-900">
                                    {dayOfMonth}
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900">
                                    {record.totalHours}h
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900">
                                    ${hourlyRate.toFixed(2)}
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900 font-medium">
                                    ${dailyEarnings.toFixed(2)}
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900">
                                    {overtimeEarnings > 0
                                      ? `$${overtimeEarnings.toFixed(2)}`
                                      : "$0.00"}
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900">
                                    ${deductions.toFixed(2)}
                                  </td>
                                  <td className="px-3 py-2 text-right text-gray-900 font-medium">
                                    $
                                    {(
                                      dailyEarnings +
                                      overtimeEarnings -
                                      deductions
                                    ).toFixed(2)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Regular Earnings:</span>
                        <span className="font-medium text-gray-900">
                          ${totalEarnings.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Overtime Earnings:</span>
                        <span className="font-medium text-gray-900">
                          ${totalOvertimeEarnings.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm border-t border-gray-200 pt-2">
                        <span className="text-gray-600">Estimated Deductions (15%):</span>
                        <span className="font-medium text-gray-900">
                          ${estimatedDeductions.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                        <span className="text-gray-900">NET SALARY:</span>
                        <span className="text-primary">
                          ${netEarnings.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Download Button */}
                    <Button onClick={generatePDF} className="w-full">
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF Payroll Sheet
                    </Button>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-600">
                      No attendance records found for {selectedEmployee.fullName} in{" "}
                      {selectedMonth}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Select an Employee
                </h2>
                <p className="text-gray-600">
                  Choose an employee from the list to generate their payroll sheet
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
