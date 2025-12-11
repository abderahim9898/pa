import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Upload, Download, Calendar, Clock, Users, Trash2 } from "lucide-react";
import { AttendanceRecord } from "@shared/api";
import { attendanceService, employeeService } from "@/lib/firebase-service";
import { Employee } from "@shared/api";
import * as XLSX from "xlsx";

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Map<string, Employee>>(new Map());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [uploadError, setUploadError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [allRecords, allEmployees] = await Promise.all([
        attendanceService.getAll(),
        employeeService.getAll(),
      ]);
      setRecords(allRecords);
      const empMap = new Map(allEmployees.map(emp => [emp.id, emp]));
      setEmployees(empMap);
    } catch (error) {
      console.error("Error loading attendance data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const csv = event.target?.result as string;
        const lines = csv.split("\n");

        const newRecords: AttendanceRecord[] = [];
        for (let i = 0; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          const values = lines[i].split(",");
          const record: AttendanceRecord = {
            id: "",
            employeeId: values[0].trim(),
            date: values[1].trim(),
            entryTime: values[2].trim(),
            exitTime: values[3].trim(),
            breaks: parseInt(values[4] || "0"),
            totalHours: 0,
            overtime: 0,
            status: "present",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          // Calculate hours
          const [entryH, entryM] = record.entryTime.split(":").map(Number);
          const [exitH, exitM] = record.exitTime.split(":").map(Number);
          const totalMinutes = (exitH * 60 + exitM) - (entryH * 60 + entryM) - record.breaks;
          record.totalHours = Math.round((totalMinutes / 60) * 10) / 10;

          if (record.totalHours > 8) {
            record.overtime = record.totalHours - 8;
          }

          newRecords.push(record);
        }

        // Save to Firebase
        for (const record of newRecords) {
          await attendanceService.create(record);
        }

        setUploadError("");
        await loadData();
      } catch (error) {
        setUploadError("Error parsing CSV file. Please check the format.");
      }
    };
    reader.readAsText(file);
  };

  const filteredRecords = records.filter((record) => record.date === selectedDate);

  const downloadTemplate = () => {
    const templateData = [
      ["Employee ID", "Date", "Entry Time", "Exit Time", "Breaks (minutes)"],
      ["EMP001", new Date("2024-01-15"), "08:30", "17:00", 60],
      ["EMP002", new Date("2024-01-15"), "09:00", "17:30", 60],
    ];

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(templateData);

    // Set column widths
    worksheet["!cols"] = [
      { wch: 15 }, // Employee ID
      { wch: 15 }, // Date
      { wch: 12 }, // Entry Time
      { wch: 12 }, // Exit Time
      { wch: 18 }, // Breaks
    ];

    // Format Date column as DATE
    const dateCol = worksheet["B2"];
    if (dateCol) {
      dateCol.z = "yyyy-mm-dd";
    }
    const dateCol2 = worksheet["B3"];
    if (dateCol2) {
      dateCol2.z = "yyyy-mm-dd";
    }

    // Add header formatting
    for (let i = 65; i <= 69; i++) {
      const cellRef = String.fromCharCode(i) + "1";
      if (worksheet[cellRef]) {
        worksheet[cellRef].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "3B82F6" } },
          alignment: { horizontal: "center" },
        };
      }
    }

    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
    XLSX.writeFile(workbook, "attendance_template.xlsx");
  };

  const handleDeleteAllAttendance = async () => {
    if (!confirm("⚠️ WARNING: This will delete ALL attendance records from Firebase. This action cannot be undone. Continue?")) {
      return;
    }

    if (!confirm("Are you absolutely sure? Click OK again to confirm deletion of all attendance records.")) {
      return;
    }

    try {
      for (const record of records) {
        await attendanceService.delete(record.id);
      }
      setRecords([]);
      alert("✓ All attendance records have been deleted successfully.");
    } catch (error) {
      console.error("Error deleting attendance records:", error);
      alert("Error deleting attendance records. Please try again.");
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading attendance data...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Attendance</h1>
            <p className="text-gray-600 mt-1">Track and manage employee attendance</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={downloadTemplate}
              className="w-full sm:w-auto"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
            <label>
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                className="hidden"
              />
              <Button className="w-full sm:w-auto cursor-pointer" asChild>
                <span>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload CSV
                </span>
              </Button>
            </label>
            <Button
              variant="destructive"
              onClick={handleDeleteAllAttendance}
              className="w-full sm:w-auto"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All
            </Button>
          </div>
        </div>

        {/* Error Message */}
        {uploadError && (
          <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
            {uploadError}
          </div>
        )}

        {/* Date Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-900">
              Select Date:
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="text-sm text-gray-600">
              {filteredRecords.length} record(s)
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Records</p>
                <p className="text-3xl font-bold text-gray-900">{records.length}</p>
              </div>
              <Clock className="w-12 h-12 text-primary/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Avg Hours/Day</p>
                <p className="text-3xl font-bold text-gray-900">
                  {(records.reduce((sum, r) => sum + r.totalHours, 0) / (records.length || 1)).toFixed(1)}h
                </p>
              </div>
              <Users className="w-12 h-12 text-info/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Overtime</p>
                <p className="text-3xl font-bold text-gray-900">
                  {records.reduce((sum, r) => sum + r.overtime, 0).toFixed(1)}h
                </p>
              </div>
              <Calendar className="w-12 h-12 text-warning/20" />
            </div>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Employee
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Entry Time
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Exit Time
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Breaks
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Total Hours
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Overtime
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => {
                  const employee = employees.get(record.employeeId);
                  return (
                  <tr
                    key={record.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {employee?.fullName || record.employeeId}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {record.entryTime}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {record.exitTime}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {record.breaks} min
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                      {record.totalHours}h
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                      {record.overtime > 0 ? `${record.overtime}h` : "-"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          record.status === "present"
                            ? "bg-success/10 text-success"
                            : record.status === "late"
                            ? "bg-warning/10 text-warning"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                );
                })}
              </tbody>
            </table>
          </div>

          {filteredRecords.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-600">No attendance records for {selectedDate}</p>
            </div>
          )}
        </div>

        {/* CSV Upload Help */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-3">Upload Format Guide</h3>
          <p className="text-sm text-blue-800 mb-4">
            Your file should have the following columns with a header row:
          </p>
          <code className="block bg-white p-4 rounded border border-blue-200 text-sm font-mono text-gray-900 overflow-x-auto mb-4">
            {`Employee ID,Date,Entry Time,Exit Time,Breaks (minutes)
EMP001,2024-01-15,08:30,17:00,60
EMP002,2024-01-15,09:00,17:30,60`}
          </code>
          <p className="text-sm text-blue-800">
            <strong>Date Format:</strong> Use YYYY-MM-DD format (e.g., 2024-01-15).
            Click "Download Template" to get a properly formatted Excel file with date formatting already applied.
          </p>
        </div>
      </div>
    </Layout>
  );
}
