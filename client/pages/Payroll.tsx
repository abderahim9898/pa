import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Download, Plus, Edit2, Trash2, DollarSign, TrendingUp } from "lucide-react";
import { PayrollRecord, Employee } from "@shared/api";
import { payrollService, employeeService } from "@/lib/firebase-service";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function PayrollPage() {
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [employees, setEmployees] = useState<Map<string, Employee>>(new Map());
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PayrollRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Partial<PayrollRecord>>({
    employeeId: "",
    baseSalary: 0,
    overtime: 0,
    overtimeAmount: 0,
    bonuses: 0,
    deductions: 0,
    netSalary: 0,
    status: "draft",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [records, allEmployees] = await Promise.all([
        payrollService.getAll(),
        employeeService.getAll(),
      ]);
      setPayrollRecords(records);
      const empMap = new Map(allEmployees.map(emp => [emp.id, emp]));
      setEmployees(empMap);
      
      if (records.length > 0) {
        setSelectedPeriod(records[0].periodStart);
      }
    } catch (error) {
      console.error("Error loading payroll data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecords = selectedPeriod
    ? payrollRecords.filter(r => r.periodStart === selectedPeriod)
    : payrollRecords;

  const chartData = payrollRecords
    .slice(0, 12)
    .map(record => ({
      period: `${record.periodStart.slice(5)}`,
      salary: record.baseSalary,
      net: record.netSalary,
      overtime: record.overtimeAmount,
    }))
    .reverse();

  const totalPayroll = filteredRecords.reduce((sum, r) => sum + r.netSalary, 0);
  const totalOvertime = filteredRecords.reduce((sum, r) => sum + r.overtimeAmount, 0);
  const totalDeductions = filteredRecords.reduce((sum, r) => sum + r.deductions, 0);
  const avgSalary = filteredRecords.length > 0 ? totalPayroll / filteredRecords.length : 0;

  const handleAddNew = () => {
    setEditingRecord(null);
    setFormData({
      employeeId: "",
      baseSalary: 0,
      overtime: 0,
      overtimeAmount: 0,
      bonuses: 0,
      deductions: 0,
      netSalary: 0,
      status: "draft",
      periodStart: new Date().toISOString().split("T")[0],
      periodEnd: new Date().toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const handleEdit = (record: PayrollRecord) => {
    setEditingRecord(record);
    setFormData(record);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this payroll record?")) {
      try {
        await payrollService.delete(id);
        setPayrollRecords(payrollRecords.filter(r => r.id !== id));
      } catch (error) {
        console.error("Error deleting payroll record:", error);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSave = {
        ...formData,
        netSalary: (formData.baseSalary || 0) + (formData.bonuses || 0) + (formData.overtimeAmount || 0) - (formData.deductions || 0),
      };

      if (editingRecord) {
        await payrollService.update(editingRecord.id, dataToSave as Partial<PayrollRecord>);
        setPayrollRecords(payrollRecords.map(r => r.id === editingRecord.id ? { ...r, ...dataToSave } : r));
      } else {
        const id = await payrollService.create(dataToSave as Omit<PayrollRecord, "id">);
        setPayrollRecords([{ ...dataToSave, id } as PayrollRecord, ...payrollRecords]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Error saving payroll record:", error);
    }
  };

  const downloadPayslips = () => {
    const csv = filteredRecords.map(r => {
      const emp = employees.get(r.employeeId);
      return `${emp?.fullName || r.employeeId},${r.periodStart},${r.baseSalary},${r.overtime},${r.overtimeAmount},${r.bonuses},${r.deductions},${r.netSalary}`;
    }).join("\n");
    
    const header = "Employee,Period,Base Salary,Overtime Hours,Overtime Amount,Bonuses,Deductions,Net Salary\n";
    const blob = new Blob([header + csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payroll_${selectedPeriod}.csv`;
    a.click();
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payroll Management</h1>
            <p className="text-gray-600 mt-1">Manage and track employee payroll</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={downloadPayslips} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4 mr-2" />
              Add Payroll
            </Button>
          </div>
        </div>

        {/* Period Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Select Period
          </label>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {[...new Set(payrollRecords.map(r => r.periodStart))].map(period => (
              <option key={period} value={period}>{period}</option>
            ))}
          </select>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Payroll</p>
                <p className="text-3xl font-bold text-gray-900">${totalPayroll.toLocaleString()}</p>
              </div>
              <DollarSign className="w-12 h-12 text-primary/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Avg Salary</p>
                <p className="text-3xl font-bold text-gray-900">${Math.round(avgSalary).toLocaleString()}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-info/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Overtime</p>
                <p className="text-3xl font-bold text-gray-900">${totalOvertime.toLocaleString()}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-warning/20" />
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Deductions</p>
                <p className="text-3xl font-bold text-gray-900">${totalDeductions.toLocaleString()}</p>
              </div>
              <DollarSign className="w-12 h-12 text-destructive/20" />
            </div>
          </div>
        </div>

        {/* Charts */}
        {chartData.length > 0 && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Salary Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="salary" stroke="#3B82F6" />
                  <Line type="monotone" dataKey="net" stroke="#10B981" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Overtime & Bonuses</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="overtime" fill="#F59E0B" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Payroll Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Employee</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Period</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Base Salary</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Overtime</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Bonuses</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Deductions</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Net Salary</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => {
                  const emp = employees.get(record.employeeId);
                  return (
                    <tr key={record.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900">{emp?.fullName || record.employeeId}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{record.periodStart}</td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">${record.baseSalary.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">${record.overtimeAmount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">${record.bonuses.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">${record.deductions.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-right font-bold text-gray-900">${record.netSalary.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          record.status === "paid"
                            ? "bg-success/10 text-success"
                            : record.status === "approved"
                            ? "bg-info/10 text-info"
                            : "bg-warning/10 text-warning"
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(record)} className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-primary">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(record.id)} className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredRecords.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-600">No payroll records for this period</p>
            </div>
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <PayrollModal
            record={editingRecord}
            employees={Array.from(employees.values())}
            formData={formData}
            setFormData={setFormData}
            onSave={handleSave}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </Layout>
  );
}

function PayrollModal({
  record,
  employees,
  formData,
  setFormData,
  onSave,
  onClose,
}: {
  record: PayrollRecord | null;
  employees: Employee[];
  formData: Partial<PayrollRecord>;
  setFormData: (data: Partial<PayrollRecord>) => void;
  onSave: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {record ? "Edit Payroll" : "Add Payroll Record"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSave} className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Employee</label>
              <select
                value={formData.employeeId || ""}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Period Start</label>
              <input
                type="date"
                value={formData.periodStart || ""}
                onChange={(e) => setFormData({ ...formData, periodStart: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Period End</label>
              <input
                type="date"
                value={formData.periodEnd || ""}
                onChange={(e) => setFormData({ ...formData, periodEnd: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Base Salary</label>
              <input
                type="number"
                value={formData.baseSalary || 0}
                onChange={(e) => setFormData({ ...formData, baseSalary: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Overtime Hours</label>
              <input
                type="number"
                value={formData.overtime || 0}
                onChange={(e) => setFormData({ ...formData, overtime: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Overtime Amount</label>
              <input
                type="number"
                value={formData.overtimeAmount || 0}
                onChange={(e) => setFormData({ ...formData, overtimeAmount: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Bonuses</label>
              <input
                type="number"
                value={formData.bonuses || 0}
                onChange={(e) => setFormData({ ...formData, bonuses: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Deductions</label>
              <input
                type="number"
                value={formData.deductions || 0}
                onChange={(e) => setFormData({ ...formData, deductions: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Status</label>
              <select
                value={formData.status || "draft"}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="draft">Draft</option>
                <option value="approved">Approved</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {record ? "Update Payroll" : "Add Payroll"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
