import Layout from "@/components/Layout";
import { FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PayrollPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payroll Management</h1>
          <p className="text-gray-600 mt-1">Generate and manage payroll records</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">
            Payroll Management
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            This page will include payroll processing, Bulletin de Paie PDF generation,
            and payroll records management. Continue prompting to customize this page.
          </p>
          <Button className="mx-auto">
            <span>Coming Soon</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Planned Features</h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>✓ Automatic payroll calculations</li>
              <li>✓ Overtime and bonus handling</li>
              <li>✓ Deductions management</li>
              <li>✓ PDF payslip generation</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
            <h3 className="font-semibold text-green-900 mb-2">Integration</h3>
            <p className="text-sm text-green-800">
              Connected with Attendance and Employee Management for seamless payroll processing.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
