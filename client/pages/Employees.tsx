import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, Search, Upload } from "lucide-react";
import { Employee } from "@shared/api";
import { parseExcelFile, mapExcelRowToEmployee } from "@/lib/excel-utils";
import { employeeService } from "@/lib/firebase-service";

// Fallback mock employee data
const MOCK_EMPLOYEES: Employee[] = [
  {
    id: "1",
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
    benefits: ["Health Insurance", "Pension"],
    deductions: ["Tax", "Social Security"],
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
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
];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const data = await employeeService.getAll();
      setEmployees(data);
    } catch (error) {
      console.error("Error loading employees:", error);
      // Keep mock data as fallback
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.matricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this employee?")) {
      try {
        await employeeService.delete(id);
        setEmployees(employees.filter((emp) => emp.id !== id));
      } catch (error) {
        console.error("Error deleting employee:", error);
      }
    }
  };

  const handleAddNew = () => {
    setEditingEmployee(null);
    setShowModal(true);
  };

  const handleSave = async (formData: any) => {
    try {
      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, {
          ...formData,
          updatedAt: new Date().toISOString(),
        });
        setEmployees(
          employees.map((emp) =>
            emp.id === editingEmployee.id
              ? { ...emp, ...formData, updatedAt: new Date().toISOString() }
              : emp
          )
        );
      } else {
        const newEmployeeData = {
          ...formData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const employeeId = await employeeService.create(newEmployeeData);
        setEmployees([{ ...newEmployeeData, id: employeeId } as Employee, ...employees]);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Error saving employee:", error);
    }
  };

  const handleExcelUpload = async (file: File) => {
    try {
      setUploadError("");
      const excelRows = await parseExcelFile(file);

      const uploadedEmployees: Employee[] = [];
      for (const row of excelRows) {
        const employeeData = mapExcelRowToEmployee(row);
        const newEmployeeData = {
          matricule: employeeData.matricule || "",
          fullName: employeeData.fullName || "",
          firstName: employeeData.firstName,
          lastName: employeeData.lastName,
          dateOfBirth: employeeData.dateOfBirth,
          cinNumber: employeeData.cinNumber,
          cinExpirationDate: employeeData.cinExpirationDate,
          address: employeeData.address,
          email: employeeData.email || "",
          phone: employeeData.phone,
          department: employeeData.department || "Engineering",
          contractType: employeeData.contractType || "CDI",
          monthlySalary: employeeData.monthlySalary || 0,
          dailySalary: employeeData.dailySalary,
          startDate: employeeData.startDate || new Date().toISOString().split('T')[0],
          benefits: employeeData.benefits || [],
          deductions: employeeData.deductions || [],
          status: employeeData.status || "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const employeeId = await employeeService.create(newEmployeeData);
        uploadedEmployees.push({ ...newEmployeeData, id: employeeId } as Employee);
      }

      setEmployees([...uploadedEmployees, ...employees]);
      setShowUploadModal(false);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Failed to parse Excel file"
      );
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading employees...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Employees</h1>
            <p className="text-gray-600 mt-1">Manage your employee records</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto flex-col sm:flex-row">
            <Button
              onClick={() => setShowUploadModal(true)}
              variant="outline"
              className="w-full sm:w-auto"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Excel
            </Button>
            <Button onClick={handleAddNew} className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or matricule..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Employees Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Matricule</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Department</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Contract</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Salary</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{employee.fullName}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.matricule}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.department}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.contractType}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                      ${employee.monthlySalary.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          employee.status === "active"
                            ? "bg-success/10 text-success"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(employee)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-primary"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(employee.id)}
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

          {filteredEmployees.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-600">No employees found matching your search.</p>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-2">Total Employees</p>
            <p className="text-3xl font-bold text-gray-900">{employees.length}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-2">Active</p>
            <p className="text-3xl font-bold text-success">
              {employees.filter((e) => e.status === "active").length}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-2">Total Monthly Payroll</p>
            <p className="text-3xl font-bold text-gray-900">
              ${employees.reduce((sum, e) => sum + e.monthlySalary, 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <EmployeeModal
            employee={editingEmployee}
            employees={employees}
            onSave={handleSave}
            onClose={() => setShowModal(false)}
            onEditExisting={(emp) => {
              setEditingEmployee(emp);
            }}
          />
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <UploadModal
            onUpload={handleExcelUpload}
            onClose={() => {
              setShowUploadModal(false);
              setUploadError("");
            }}
            error={uploadError}
          />
        )}
      </div>
    </Layout>
  );
}

function EmployeeModal({
  employee,
  employees,
  onSave,
  onClose,
  onEditExisting,
}: {
  employee: Employee | null;
  employees: Employee[];
  onSave: (data: any) => void;
  onClose: () => void;
  onEditExisting?: (emp: Employee) => void;
}) {
  const getNextMatricule = (): string => {
    if (employee) return employee.matricule;

    const matricules = employees
      .map((emp) => {
        const num = parseInt(emp.matricule.replace(/\D/g, ""), 10);
        return isNaN(num) ? 0 : num;
      })
      .filter((num) => num > 0);

    const maxNum = matricules.length > 0 ? Math.max(...matricules) : 0;
    const nextNum = maxNum + 1;
    return `EMP${String(nextNum).padStart(3, "0")}`;
  };

  const defaultFormData = {
    matricule: getNextMatricule(),
    fullName: "",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    cinNumber: "",
    cinExpirationDate: "",
    address: "",
    email: "",
    phone: "",
    department: "Engineering",
    contractType: "CDI",
    monthlySalary: 0,
    dailySalary: 0,
    startDate: "",
    benefits: [],
    deductions: [],
    status: "active",
  };

  const [formData, setFormData] = useState(
    employee ? { ...defaultFormData, ...employee } : defaultFormData
  );
  const [cinMatch, setCinMatch] = useState<Employee | null>(null);

  const handleCinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cinValue = e.target.value.trim();
    setFormData({ ...formData, cinNumber: cinValue });

    if (!cinValue) {
      setCinMatch(null);
      return;
    }

    const matched = employees.find(
      (emp) =>
        emp.cinNumber &&
        emp.cinNumber.toLowerCase() === cinValue.toLowerCase() &&
        emp.id !== employee?.id
    );

    if (matched) {
      setCinMatch(matched);
      setFormData({
        ...matched,
        matricule: matched.matricule,
        fullName: matched.fullName,
        firstName: matched.firstName || "",
        lastName: matched.lastName || "",
        dateOfBirth: matched.dateOfBirth || "",
        cinNumber: matched.cinNumber || "",
        cinExpirationDate: matched.cinExpirationDate || "",
        address: matched.address || "",
        email: matched.email,
        phone: matched.phone || "",
        department: matched.department,
        contractType: matched.contractType,
        monthlySalary: matched.monthlySalary,
        dailySalary: matched.dailySalary || 0,
        startDate: matched.startDate,
        benefits: matched.benefits,
        deductions: matched.deductions,
        status: matched.status,
      });
    } else {
      setCinMatch(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {employee ? "Edit Employee" : "Add Employee"}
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
                Matricule
              </label>
              <input
                type="text"
                value={formData.matricule}
                onChange={(e) =>
                  setFormData({ ...formData, matricule: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                First Name (Prénom)
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Last Name (Nom)
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Date of Birth (Date de Naissance)
              </label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                CIN Number (N° CIN)
              </label>
              <input
                type="text"
                value={formData.cinNumber}
                onChange={handleCinChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  cinMatch
                    ? "border-success/50 focus:ring-success"
                    : "border-gray-300 focus:ring-primary"
                }`}
              />
              {cinMatch && (
                <div className="mt-2 p-3 bg-success/10 border border-success/20 rounded-lg flex items-center justify-between">
                  <p className="text-sm text-success font-medium">
                    ✓ Existing employee found: {cinMatch.fullName} ({cinMatch.matricule})
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onEditExisting?.(cinMatch);
                      onClose();
                    }}
                    className="ml-2 px-3 py-1 bg-success text-white text-sm font-medium rounded hover:bg-success/90 transition"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                CIN Expiration Date (Date Expire CIN)
              </label>
              <input
                type="date"
                value={formData.cinExpirationDate}
                onChange={(e) =>
                  setFormData({ ...formData, cinExpirationDate: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Address (Adresse)
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Department
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Contract Type
              </label>
              <select
                value={formData.contractType}
                onChange={(e) =>
                  setFormData({ ...formData, contractType: e.target.value as any })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="CDI">CDI</option>
                <option value="CDD">CDD</option>
                <option value="Stage">Stage</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Monthly Salary
              </label>
              <input
                type="number"
                value={formData.monthlySalary}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    monthlySalary: parseFloat(e.target.value),
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {employee ? "Update Employee" : "Add Employee"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UploadModal({
  onUpload,
  onClose,
  error,
}: {
  onUpload: (file: File) => Promise<void>;
  onClose: () => void;
  error: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsLoading(true);
    try {
      await onUpload(file);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Upload Employees</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-900">
              Excel File
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition cursor-pointer">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
                id="file-input"
                required
              />
              <label htmlFor="file-input" className="cursor-pointer block">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  {file ? file.name : "Click to select or drag and drop"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Supports .xlsx, .xls, .csv
                </p>
              </label>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900 font-medium mb-2">
              Expected columns (case-insensitive):
            </p>
            <div className="text-xs text-blue-800 space-y-1">
              <p>• Matricule • Full Name / (Nom + Prenome)</p>
              <p>• Email • Phone • Department • Contract Type</p>
              <p>• Monthly Salary • Daily Salary • Start Date</p>
              <p>• Date of Birth (Date de Naissence) • CIN Number (N° CIN)</p>
              <p>• CIN Expiration Date (Date Expire CIN) • Address (Adresse)</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-900">{error}</p>
            </div>
          )}

          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={!file || isLoading}>
              {isLoading ? "Uploading..." : "Upload"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
