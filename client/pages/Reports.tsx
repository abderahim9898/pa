import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Download, Calendar, Users, Clock, TrendingUp } from "lucide-react";
import { Employee, AttendanceRecord, PayrollRecord } from "@shared/api";
import { employeeService, attendanceService, payrollService } from "@/lib/firebase-service";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportsPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    // Set default date range to last 30 days
    const end = new Date();
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    setDateRange({
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    });
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [empData, attData, payData] = await Promise.all([
        employeeService.getAll(),
        attendanceService.getAll(),
        payrollService.getAll(),
      ]);
      setEmployees(empData);
      setAttendance(attData);
      setPayroll(payData);
    } catch (error) {
      console.error("Error loading reports data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter data by date range
  const filteredAttendance = attendance.filter(
    (rec) =>
      rec.date >= dateRange.start && rec.date <= dateRange.end
  );

  // Calculate statistics
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === "active").length;
  const totalAttendanceRecords = filteredAttendance.length;
  const presentCount = filteredAttendance.filter(a => a.status === "present").length;
  const absentCount = filteredAttendance.filter(a => a.status === "absent").length;
  const lateCount = filteredAttendance.filter(a => a.status === "late").length;
  const avgHoursPerDay = filteredAttendance.length > 0
    ? (filteredAttendance.reduce((sum, a) => sum + a.totalHours, 0) / filteredAttendance.length).toFixed(1)
    : "0";
  const totalOvertimeHours = filteredAttendance.reduce((sum, a) => sum + a.overtime, 0);
  const totalPayroll = payroll.reduce((sum, p) => sum + p.netSalary, 0);
  const avgSalary = payroll.length > 0 ? payroll.reduce((sum, p) => sum + p.netSalary, 0) / payroll.length : 0;

  // Attendance by status
  const attendanceByStatus = [
    { name: "Present", value: presentCount, fill: "#10B981" },
    { name: "Absent", value: absentCount, fill: "#EF4444" },
    { name: "Late", value: lateCount, fill: "#F59E0B" },
  ];

  // Attendance trend (last 10 days)
  const attendanceTrendData = filteredAttendance
    .reduce((acc: any[], record) => {
      const existing = acc.find(a => a.date === record.date);
      if (existing) {
        existing.count++;
        existing.avgHours = (existing.avgHours * (existing.count - 1) + record.totalHours) / existing.count;
      } else {
        acc.push({ date: record.date, count: 1, avgHours: record.totalHours });
      }
      return acc;
    }, [])
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10);

  // Department distribution
  const departmentStats = employees.reduce((acc: any, emp) => {
    const existing = acc.find((d: any) => d.name === emp.department);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: emp.department, value: 1 });
    }
    return acc;
  }, []);

  // Salary distribution
  const salaryRanges = [
    { range: "< 2000", count: employees.filter(e => e.monthlySalary < 2000).length },
    { range: "2000-3000", count: employees.filter(e => e.monthlySalary >= 2000 && e.monthlySalary < 3000).length },
    { range: "3000-4000", count: employees.filter(e => e.monthlySalary >= 3000 && e.monthlySalary < 4000).length },
    { range: "> 4000", count: employees.filter(e => e.monthlySalary >= 4000).length },
  ];

  // Top overtime employees
  const overtimeByEmployee = filteredAttendance.reduce((acc: any, record) => {
    const existing = acc.find((e: any) => e.employeeId === record.employeeId);
    if (existing) {
      existing.overtime += record.overtime;
    } else {
      acc.push({ employeeId: record.employeeId, overtime: record.overtime });
    }
    return acc;
  }, [])
    .sort((a: any, b: any) => b.overtime - a.overtime)
    .slice(0, 5)
    .map((item: any) => ({
      ...item,
      name: employees.find(e => e.id === item.employeeId)?.fullName || item.employeeId,
    }));

  const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6"];

  const downloadReport = () => {
    const reportData = `
HR MANAGEMENT SYSTEM - REPORT
Generated: ${new Date().toLocaleString()}
Date Range: ${dateRange.start} to ${dateRange.end}

=== EMPLOYEE STATISTICS ===
Total Employees: ${totalEmployees}
Active Employees: ${activeEmployees}
Inactive Employees: ${totalEmployees - activeEmployees}

=== ATTENDANCE STATISTICS ===
Total Records: ${totalAttendanceRecords}
Present: ${presentCount}
Absent: ${absentCount}
Late: ${lateCount}
Average Hours/Day: ${avgHoursPerDay}h
Total Overtime Hours: ${totalOvertimeHours.toFixed(1)}h

=== PAYROLL STATISTICS ===
Total Payroll: $${totalPayroll.toLocaleString()}
Average Salary: $${Math.round(avgSalary).toLocaleString()}
Number of Records: ${payroll.length}

=== DEPARTMENT DISTRIBUTION ===
${departmentStats.map((d: any) => `${d.name}: ${d.value}`).join("\n")}

=== TOP OVERTIME EMPLOYEES ===
${overtimeByEmployee.map((e: any) => `${e.name}: ${e.overtime.toFixed(1)}h`).join("\n")}
    `;
    
    const blob = new Blob([reportData], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-1">View insights and analytics</p>
          </div>
          <button
            onClick={downloadReport}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
          >
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>

        {/* Date Range Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-900 mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-900 mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Employees</p>
                <p className="text-3xl font-bold text-gray-900">{totalEmployees}</p>
              </div>
              <Users className="w-12 h-12 text-primary/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Active Employees</p>
                <p className="text-3xl font-bold text-success">{activeEmployees}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-success/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Avg Hours/Day</p>
                <p className="text-3xl font-bold text-gray-900">{avgHoursPerDay}h</p>
              </div>
              <Clock className="w-12 h-12 text-info/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Payroll</p>
                <p className="text-2xl font-bold text-gray-900">${(totalPayroll / 1000).toFixed(0)}K</p>
              </div>
              <TrendingUp className="w-12 h-12 text-warning/20" />
            </div>
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Attendance Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={attendanceByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {attendanceByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Department Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={departmentStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {departmentStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Salary Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={salaryRanges}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Trend */}
        {attendanceTrendData.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Attendance Trend (Last 10 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={attendanceTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="count" stroke="#3B82F6" name="Records" />
                <Line yAxisId="right" type="monotone" dataKey="avgHours" stroke="#10B981" name="Avg Hours" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top Overtime Employees */}
        {overtimeByEmployee.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Top Overtime Employees</h3>
            <div className="space-y-3">
              {overtimeByEmployee.map((emp: any, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                  <div className="flex items-center gap-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-warning h-2 rounded-full"
                        style={{
                          width: `${(emp.overtime / Math.max(...overtimeByEmployee.map((e: any) => e.overtime))) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <p className="text-sm font-bold text-gray-900 w-16 text-right">{emp.overtime.toFixed(1)}h</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Statistics Table */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Attendance Details</h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-600 mb-1">Total Records</p>
              <p className="text-2xl font-bold text-blue-900">{totalAttendanceRecords}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-600 mb-1">Present</p>
              <p className="text-2xl font-bold text-green-900">{presentCount}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-600 mb-1">Absent</p>
              <p className="text-2xl font-bold text-red-900">{absentCount}</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm text-yellow-600 mb-1">Late</p>
              <p className="text-2xl font-bold text-yellow-900">{lateCount}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
