import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { seedDatabase } from "./mocks/db.ts";

async function enableMocking() {
  if (!import.meta.env.DEV) return;

  // 1. Seed IndexedDB first
  await seedDatabase();

  // 2. Start MSW
  const { worker } = await import("./mocks/browser");
  return worker.start({ onUnhandledRequest: "bypass" });
}

enableMocking().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});

// async function bootstrap() {
//   await enableMocking();

// }

// void bootstrap();
