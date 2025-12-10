import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, Search } from "lucide-react";
import { Advance, Employee } from "@shared/api";
import { advanceService, employeeService } from "@/lib/firebase-service";

export default function AdvancesPage() {
  const [advances, setAdvances] = useState<Advance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingAdvance, setEditingAdvance] = useState<Advance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [advancesData, employeesData] = await Promise.all([
        advanceService.getAll(),
        employeeService.getAll(),
      ]);
      setAdvances(advancesData);
      setEmployees(employeesData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAdvances = advances.filter((advance) => {
    const employee = employees.find((e) => e.id === advance.employeeId);
    const query = searchQuery.toLowerCase();
    return (
      employee?.fullName.toLowerCase().includes(query) ||
      advance.reason?.toLowerCase().includes(query) ||
      advance.status.toLowerCase().includes(query)
    );
  });

  const handleEdit = (advance: Advance) => {
    setEditingAdvance(advance);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this advance request?")) {
      try {
        await advanceService.delete(id);
        setAdvances(advances.filter((a) => a.id !== id));
      } catch (error) {
        console.error("Error deleting advance:", error);
      }
    }
  };

  const handleAddNew = () => {
    setEditingAdvance(null);
    setShowModal(true);
  };

  const handleSave = async (formData: any) => {
    try {
      if (editingAdvance) {
        await advanceService.update(editingAdvance.id, {
          ...formData,
          updatedAt: new Date().toISOString(),
        });
        setAdvances(
          advances.map((a) =>
            a.id === editingAdvance.id
              ? { ...a, ...formData, updatedAt: new Date().toISOString() }
              : a
          )
        );
      } else {
        const newAdvanceData = {
          ...formData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const advanceId = await advanceService.create(newAdvanceData);
        setAdvances([
          { ...newAdvanceData, id: advanceId } as Advance,
          ...advances,
        ]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Error saving advance:", error);
    }
  };

  const getEmployeeName = (employeeId: string) => {
    return employees.find((e) => e.id === employeeId)?.fullName || "Unknown";
  };

  const totalAdvances = advances.reduce((sum, a) => sum + a.amount, 0);
  const pendingAdvances = advances.filter((a) => a.status === "pending");
  const approvedAdvances = advances.filter((a) => a.status === "approved");

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading advances...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Advances (Avance)</h1>
            <p className="text-gray-600 mt-1">Manage salary advance requests</p>
          </div>
          <Button onClick={handleAddNew} className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Request Advance
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by employee, reason, or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Advances Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Employee
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Request Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Monthly Deduction
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Reason
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAdvances.map((advance) => (
                  <tr
                    key={advance.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">
                        {getEmployeeName(advance.employeeId)}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                      ${advance.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(advance.requestDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      ${advance.monthlyDeduction.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {advance.reason || "-"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          advance.status === "pending"
                            ? "bg-warning/10 text-warning"
                            : advance.status === "approved"
                              ? "bg-success/10 text-success"
                              : advance.status === "rejected"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-info/10 text-info"
                        }`}
                      >
                        {advance.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(advance)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-primary"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(advance.id)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredAdvances.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-600">
                {searchQuery
                  ? "No advances found matching your search."
                  : "No advance requests found. Create your first request."}
              </p>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-2">Total Advances</p>
            <p className="text-3xl font-bold text-gray-900">
              ${totalAdvances.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-2">{advances.length} requests</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-2">Pending</p>
            <p className="text-3xl font-bold text-warning">
              ${pendingAdvances.reduce((sum, a) => sum + a.amount, 0).toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {pendingAdvances.length} requests
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-2">Approved</p>
            <p className="text-3xl font-bold text-success">
              ${approvedAdvances.reduce((sum, a) => sum + a.amount, 0).toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {approvedAdvances.length} requests
            </p>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <AdvanceModal
            advance={editingAdvance}
            employees={employees}
            onSave={handleSave}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </Layout>
  );
}

function AdvanceModal({
  advance,
  employees,
  onSave,
  onClose,
}: {
  advance: Advance | null;
  employees: Employee[];
  onSave: (data: any) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState(
    advance || {
      employeeId: "",
      amount: 0,
      requestDate: new Date().toISOString().split("T")[0],
      approvalDate: "",
      deductionStartDate: "",
      deductionEndDate: "",
      monthlyDeduction: 0,
      reason: "",
      status: "pending",
      notes: "",
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {advance ? "Edit Advance" : "Request Advance"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Employee
              </label>
              <select
                value={formData.employeeId}
                onChange={(e) =>
                  setFormData({ ...formData, employeeId: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                <option value="">Select an employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Amount
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value),
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Request Date
              </label>
              <input
                type="date"
                value={formData.requestDate}
                onChange={(e) =>
                  setFormData({ ...formData, requestDate: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Approval Date
              </label>
              <input
                type="date"
                value={formData.approvalDate}
                onChange={(e) =>
                  setFormData({ ...formData, approvalDate: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Monthly Deduction
              </label>
              <input
                type="number"
                value={formData.monthlyDeduction}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    monthlyDeduction: parseFloat(e.target.value),
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Deduction Start Date
              </label>
              <input
                type="date"
                value={formData.deductionStartDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    deductionStartDate: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Deduction End Date
              </label>
              <input
                type="date"
                value={formData.deductionEndDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    deductionEndDate: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as any,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Reason
              </label>
              <input
                type="text"
                value={formData.reason}
                onChange={(e) =>
                  setFormData({ ...formData, reason: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {advance ? "Update Advance" : "Request Advance"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
