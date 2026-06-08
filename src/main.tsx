import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.tsx";
import { seedDatabase } from "./mocks/db.ts";

const queryClient = new QueryClient();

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
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  );
});

// async function bootstrap() {
//   await enableMocking();

// }

// void bootstrap();
