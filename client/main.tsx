import "./global.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { setupSeedingCommand } from "./lib/seed-utils";

// Setup database seeding command for manual triggering
setupSeedingCommand();

createRoot(document.getElementById("root")!).render(<App />);
