import Layout from "@/components/Layout";
import { BarChart3, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">View insights and generate reports</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">
            Reports & Analytics
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Advanced analytics dashboard with employee statistics, payroll reports,
            and attendance trends. Continue prompting to customize this page.
          </p>
          <Button className="mx-auto">
            <span>Coming Soon</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
            <h3 className="font-semibold text-purple-900 mb-2">Report Types</h3>
            <ul className="text-sm text-purple-800 space-y-2">
              <li>✓ Monthly attendance reports</li>
              <li>✓ Payroll summaries</li>
              <li>✓ Employee statistics</li>
              <li>✓ Department analytics</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 border border-orange-200">
            <h3 className="font-semibold text-orange-900 mb-2">Export Options</h3>
            <p className="text-sm text-orange-800">
              Export reports as PDF or CSV for further analysis and archiving.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
