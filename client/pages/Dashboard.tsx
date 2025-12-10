import Layout from "@/components/Layout";
import { Users, Clock, FileText, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const stats = [
    { label: "Total Employees", value: "487", icon: Users, color: "blue" },
    { label: "Present Today", value: "456", icon: Clock, color: "green" },
    { label: "Pending Payroll", value: "$42K", icon: FileText, color: "orange" },
    { label: "Growth", value: "+12%", icon: TrendingUp, color: "purple" },
  ];

  const quickActions = [
    { label: "Add Employee", path: "/employees", icon: Users },
    { label: "Upload Attendance", path: "/attendance", icon: Clock },
    { label: "Generate Payroll", path: "/payroll", icon: FileText },
    { label: "View Reports", path: "/reports", icon: TrendingUp },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your HR overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            const colorClasses = {
              blue: "bg-blue-50 text-blue-600",
              green: "bg-green-50 text-green-600",
              orange: "bg-orange-50 text-orange-600",
              purple: "bg-purple-50 text-purple-600",
            };
            return (
              <div key={i} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <Link key={i} to={action.path}>
                  <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                    <Icon className="w-6 h-6" />
                    <span className="text-sm">{action.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Uploads</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div>
                  <p className="font-medium text-gray-900">Attendance - January 15</p>
                  <p className="text-sm text-gray-600">450 records uploaded</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  Success
                </span>
              </div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div>
                  <p className="font-medium text-gray-900">Attendance - January 14</p>
                  <p className="text-sm text-gray-600">448 records uploaded</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  Success
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Attendance - January 13</p>
                  <p className="text-sm text-gray-600">447 records uploaded</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  Success
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Tasks</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4 pb-4 border-b border-gray-200">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Monthly Payroll Due</p>
                  <p className="text-sm text-gray-600">January 25, 2024</p>
                </div>
              </div>
              <div className="flex items-start gap-4 pb-4 border-b border-gray-200">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Contract Reviews</p>
                  <p className="text-sm text-gray-600">3 employees</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Team Meeting</p>
                  <p className="text-sm text-gray-600">January 20, 2024 - 10:00 AM</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Getting Started Card */}
        <div className="bg-gradient-to-r from-primary to-blue-600 rounded-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-3">Need Help?</h2>
          <p className="mb-4 text-blue-100">
            Check our documentation to learn more about managing employees, tracking attendance, and processing payroll.
          </p>
          <Button variant="secondary" className="w-full sm:w-auto">
            View Documentation
          </Button>
        </div>
      </div>
    </Layout>
  );
}
