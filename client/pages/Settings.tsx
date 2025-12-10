import Layout from "@/components/Layout";
import { Settings as SettingsIcon, ArrowRight, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { seedDatabase } from "@/lib/seed-data";

export default function SettingsPage() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setSeedMessage("");
    try {
      await seedDatabase();
      setSeedMessage("✓ Demo data seeded successfully! Reloading...");
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      setSeedMessage(
        `✗ Error: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Manage your account and preferences</p>
        </div>

        {/* Demo Data Seeding */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">Seed Demo Data</h3>
              </div>
              <p className="text-sm text-blue-800 mb-4">
                Populate the database with sample employees, contracts, advances, and attendance records for testing.
              </p>
              {seedMessage && (
                <p
                  className={`text-sm mb-4 ${
                    seedMessage.startsWith("✓")
                      ? "text-green-700"
                      : "text-red-700"
                  }`}
                >
                  {seedMessage}
                </p>
              )}
            </div>
            <Button
              onClick={handleSeedDatabase}
              disabled={isSeeding}
              className="ml-4"
            >
              {isSeeding ? "Seeding..." : "Seed Database"}
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <SettingsIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">
            Settings & Configuration
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Account settings, user management, email notifications, and system configuration.
            Continue prompting to customize this page.
          </p>
          <Button className="mx-auto">
            <span>Coming Soon</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg p-6 border border-teal-200">
            <h3 className="font-semibold text-teal-900 mb-2">Account Settings</h3>
            <ul className="text-sm text-teal-800 space-y-2">
              <li>✓ Profile management</li>
              <li>✓ Email notifications</li>
              <li>✓ Password security</li>
              <li>✓ Two-factor authentication</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-6 border border-pink-200">
            <h3 className="font-semibold text-pink-900 mb-2">System Configuration</h3>
            <p className="text-sm text-pink-800">
              Configure payroll parameters, tax settings, company information, and user roles.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
