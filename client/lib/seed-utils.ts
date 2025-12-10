import { seedDatabase } from "./seed-data";

// Expose seed function to window for manual triggering in browser console
declare global {
  interface Window {
    seedHRFlowDatabase?: () => Promise<void>;
  }
}

export function setupSeedingCommand() {
  if (typeof window !== "undefined") {
    window.seedHRFlowDatabase = async () => {
      console.log("Starting HRFlow database seeding...");
      try {
        await seedDatabase();
        console.log("✓ Database seeding completed!");
        window.location.reload();
      } catch (error) {
        console.error("✗ Database seeding failed:", error);
      }
    };
  }
}
