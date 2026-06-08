````markdown
# Quant Core — Loan Origination Hub (`quant-core`)

A high-performance, institutional-grade Loan Origination registry and creation workspace built with React, TypeScript, and Tailwind CSS. The app features a borderless asset/loan dashboard matching premium terminal aesthetics, high-density metric reporting, custom filtering engines, and localized state persistence.

---

## 🚀 Quick Start & Docker Commands

This workspace uses a multi-stage Docker setup with a global Node environment utility to ensure quick, predictable grading evaluation without any local machine dependencies.

### Spin Up the Application

From the project root directory, run:

```bash
docker compose up --build
```
````

Once the container layers initialize, open your browser and navigate to:

- **Application Hub:** `http://localhost:3000`

### Tear Down the Environment

```bash
docker compose down

```

---

## 💾 Architecture & Local Data Layer

To meet the requirement for a fully self-contained local caching layer without dependencies on external live hosting engines, this application uses a hybrid storage framework combining **Mock Service Worker (MSW)** and **IndexedDB**:

- **Mock Service Worker (MSW):** Intercepts client-side standard browser `fetch` network requests natively at the Service Worker level based on your precise `/api/loans` contract routes. This provides a clean separation of network interfaces from actual UI orchestration.
- **IndexedDB Backend:** Serves as our zero-overhead storage bank. Unlike simple volatile in-memory storage arrays, IndexedDB ensures that mock draft configurations, status edits, and newly registered applications survive manual hard browser refreshes.

---

## 📋 API Contract Schema

The internal MSW handler layer maps directly to the following TypeScript definitions and REST endpoints:

### Core Enums & Data Shape

```typescript
export interface LoanApplication {
  id: string;
  status: "PENDING" | "APPROVED" | "DECLINED" | "DRAFT";
  productType: "Commercial" | "Retail" | "SME" | "Agriculture";
  branch: string;
  relationshipOfficer: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  collateralValue?: number;
  collateralDescription?: string;
  riskFlags: string[];
  createdAt: string;
}
```

### Endpoints Intercepted By MSW

- `GET /api/loans` — Retrieves all stored collection records.
- `GET /api/loans/:id` — Pulls a single targeted asset entity profile.
- `POST /api/loans` — Creates a fully validated loan record.
- `PUT /api/loans/:id` — Updates core status parameters or metric data.
- `PUT /api/loans/:id/draft` — Intercepts and caches incremental mid-stage step variables.
- `DELETE /api/loans/:id` — Terminates/withdraws the given application resource context.

---

## 🛠️ Tradeoffs, Next Steps & Core Banking Context

### Engineering Tradeoffs Made

- **Global Node `serve` process inside Docker:** Instead of initializing an optimized production-grade reverse Nginx gateway wrapper, I opted for an accessible `serve -s` execution layer. This preserves Single Page Application (SPA) client-side index routing while minimizing review setup times.
- **Local UI Validation Over Remote Checks:** Multi-step validation checks are processed within the frontend hook workflow to guarantee instantaneous visual user response feedback before data hits the networking pipeline.

### Unfinished Enhancements (What I'd build next with more time)

- **Full Dual-Control Maker-Checker Workflow:** Given my engineering background working directly within **Core Banking systems**, I would have loved to play around with this deeply. With more time, I would build an explicit dual-authorization queue separating the Relationship Officer (the Maker who initiates the asset entry) from the Credit Risk Officer (the Checker who evaluates flags and issues final approval sign-offs).
- **Document Upload Pipeline:** A system parsing binary mock file uploads directly into localized Base64 records inside IndexedDB to simulate asset verification pipelines.
- **Role-Based Auth System:** An explicit mock session management framework (`/api/auth`) to alter workspace dashboards based on executive clearance parameters.

```

```
