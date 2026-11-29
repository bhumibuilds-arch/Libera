# Libera — Modernized Library Management System
**Track:** PS31 — Application Modernization  
**Architecture:** Monolithic Baseline ➔ Independently Deployable Microservices with Graftcode  
**Core Technologies:** Next.js 14, TypeScript, Tailwind CSS, Lucide Icons, Node.js, Graftcode Gateway (`gg`), Hypertube v3.2 Protocol

---

## 1. Executive Summary & Objective

**Libera** demonstrates the end-to-end modernization of a traditional, tightly coupled monolithic library management system into independently deployable domain modules. 

Traditional application modernization typically incurs a massive **"integration tax"**: developers are forced to write hundreds of lines of REST controllers, HTTP serializers, custom DTO mappings, and hand-crafted client SDKs merely to decouple services. Furthermore, switching execution topologies between in-process monolith and remote microservices requires extensive code rewrites.

**With Graftcode:**
- **Zero REST Glue:** Public TypeScript/JavaScript module methods **are** the contract.
- **Topology via Configuration:** Switching between **Local In-Process Monolith** and **Remote Graftcode Microservices** is accomplished through a single configuration setting (`GraftConfig.host = 'inMemory'` vs `GraftConfig.host = 'ws://localhost:8080/ws'`).
- **100% Business Logic Reuse:** Zero lines of core business logic are rewritten or altered to change execution modes.
- **Real Binary RPC:** Inter-module communication (e.g. LendingModule validating patrons or decrementing book copies) occurs over the **Hypertube binary WebSocket protocol (v3.2)** with sub-5ms round-trip latency.

---

## 2. System Architecture

### Before: Monolithic Baseline (`src/legacy/`)
In the legacy monolithic baseline, all domains reside in a single shared-memory process heap with direct pointer dereferencing:
- `LegacyBookManager`: Exposes a public mutable map `inventory`.
- `LegacyMemberManager`: Exposes a public mutable map `members`.
- `LegacyLendingManager`: Tightly coupled coordinator. During `issueBook()`, it reaches directly into `inventory` and mutates `availableCopies` in-place, while synchronously dereferencing `members`.
- **Architectural Vulnerabilities:**
  - **Zero Failure Domain Isolation:** A fatal crash or memory leak in catalog routines terminates lending transactions.
  - **No Independent Scalability:** High loan volume cannot scale independently from inventory queries.
  - **No Distributed Deployment:** Impossible to deploy modules across isolated physical hosts or containers without a complete rewrite.

### After: Modernized Graftcode Architecture (`src/modules/` & `src/graft/`)
The application is decomposed into three isolated, independently deployable domain modules:
1. **Book Module (`BookService`):**
   - `addBook(dto)`: Registers catalog entries.
   - `updateBook(id, updates)`: Updates metadata and copies.
   - `getBook(id)` / `getAllBooks()`: Retrieves book records.
   - `searchBooks(query, category)`: Multi-attribute catalog search.
   - `checkAvailability(bookId)`: Stateless availability query.
   - `decrementAvailability(bookId)` / `incrementAvailability(bookId)`: Atomic stock mutations.
2. **Member Module (`MemberService`):**
   - `registerMember(dto)`: Registers patrons with tier-based borrowing quotas (Student: 4, Faculty: 10, Premium: 8).
   - `updateMember(id, updates)`: Modifies member details.
   - `getMember(id)` / `getAllMembers()`: Retrieves member profiles.
   - `searchMembers(query)`: Searches across names, emails, and departments.
   - `validateMemberForLending(memberId)`: Stateless eligibility check (verifies account status, active loan counts, and absence of overdue penalties).
3. **Lending Module (`LendingService`):**
   - `issueBook(req)`: Coordinates book borrowing. Remotely validates member eligibility and verifies book stock over Graftcode Hypertube RPC before creating loan records.
   - `returnBook(loanId)`: Assesses overdue fines ($1.00/day after due date) and restocks books remotely.
   - `calculateOverdueFines(loan)`: Precise day-differential fine calculation.
   - `getActiveLoans()` / `getOverdueLoans()` / `getLendingHistory()`: Circulation tracking.
   - `getStats()`: Aggregated library metrics.

```
+-------------------------------------------------------------------------+
|                           LIBERA WEB FRONTEND                           |
|       Next.js 14 App Router  •  Tailwind CSS  •  Lucide Icons           |
+-------------------------------------------------------------------------+
                                    │
                                    ▼
+-------------------------------------------------------------------------+
|                  GRAFTCODE CLIENT DISPATCHER (GraftClient)              |
|                                                                         |
|   Configuration Topology:                                               |
|   • Local Mode:  GraftConfig.host = 'inMemory'                         |
|   • Remote Mode: GraftConfig.host = 'ws://localhost:8080/ws'            |
+-------------------------------------------------------------------------+
            │                                             │
   (host = 'inMemory')                           (host = 'ws://...')
            │                                             │
            ▼                                             ▼
+-----------------------+              +----------------------------------+
|   LOCAL IN-PROCESS    |              |      GRAFTCODE GATEWAY NODE      |
|  Direct Module Call   |              |  Binary Hypertube WS (Port 8080) |
|  (~0.3ms latency)     |              |  Vision Developer UI (Port 8081) |
+-----------------------+              +----------------------------------+
                                                      │
                       ┌──────────────────────────────┼──────────────────────────────┐
                       ▼                              ▼                              ▼
             +--------------------+         +--------------------+         +--------------------+
             |    BOOK MODULE     |         |   MEMBER MODULE    |         |   LENDING MODULE   |
             |   (BookService)    |         |  (MemberService)   |         |  (LendingService)  |
             +--------------------+         +--------------------+         +--------------------+
                       │                              │                              │
                       └──────────────────────────────┴──────────────────────────────┘
                                                      │
                                                      ▼
                                       +-----------------------------+
                                       |    PERSISTENT DATA STORE    |
                                       |   data/libera-store.json    |
                                       +-----------------------------+
```

---

## 3. Graftcode Gateway & Configuration

The project integrates the official **Graftcode Gateway (`gg.exe`)** and the official **Hypertube Node.js SDK (`hypertube-nodejs-sdk`)**.

### Environment Configuration (`.env`)
```env
# Graftcode Project Key (Configured as requested)
GC_PROJECT_KEY=bhumiarora:eyJhbGciOiJSUzI1NiIsImtpZCI6IjAxYTIyNmMxLTc2ZTUtNzBkMS05MTdlLWE2YjMxMGI4OWRlOSIsInR5cCI6IkpXVCJ9.eyJwaWQiOiIwMWEyMjZjMC1iM2NmLTc1ZmYtYjI1OS1lYzA5NzhkMWUxYzkiLCJraWQiOiIwMWEyMjZjMS03NmU1LTcwZDEtOTE3ZS1hNmIzMTBiODlkZTkiLCJpYXQiOjE3OTU5NDY1NDIsImV4cCI6MjUzNDAyMzAwNzk5LCJpc3MiOiJncmFmdGNvZGUtZ2F0ZXdheSIsImF1ZCI6ImdyYWZ0Y29kZS1hcGkifQ.LHHwoeKFyBLrekIx7X98rudDdQnApR0gkqeTaoVHYn1jvKBYrX9nhO-JplqB9IutCC7TbRkaCKB2_A2NxxLc63G75G7Y7c9lyThZaMxKJGgApOZoTY5CpxrXcLXZi_7Hmj6twBUnQ19L0nQb-GZuGha7_6LYtAVnXWpAmWPbqdxM3vsahMrMQar2ZFaayB_cLmZowLexXZgqlsQK7PN1dXwggrD-kemaFBbN9Eo3h5OKKIkWKW1KbbS7-8tTKPthj1DpedQNzbT6upoPF2tadI2yZYJRHmHSdDC9C2SMTBTBXpUEbS3aeh7Mjr90R4nNkUN_Zm6otX1r6mQWfe9L1Q

# Modernization Execution Mode: "local" (in-process) or "remote" (Graftcode Hypertube RPC)
EXECUTION_MODE=remote

# Gateway Configuration
GRAFT_HOST=ws://localhost:8080/ws
GRAFT_GATEWAY_PORT=8080
GRAFT_HTTP_PORT=8081
```

### Gateway Endpoints
- **WebSocket Listener:** `ws://localhost:8080/ws` (Hypertube binary RPC communication)
- **Graftcode Vision UI:** `http://localhost:8081/GV` (Contract visualization, method signatures, live test runner)
- **Health & Status API:** `http://localhost:8081/status` (Gateway node diagnostics)

---

## 4. UI Dashboard Pages

| Page | Route | Description |
|------|-------|-------------|
| **Overview** | `/` | Executive dashboard with catalog summary, active/overdue loans, accrued fines, gateway status card, and recent lending activity. |
| **Books Catalog** | `/books` | Searchable book inventory, filter by technical discipline, add new book modal, edit metadata, and real-time stock adjustment (+/-). |
| **Member Registry** | `/members` | Member directory, registration modal, membership tier quotas (Student, Faculty, Premium), and remote eligibility verification inspector. |
| **Issue Books** | `/lending` | Guided loan issuance workflow. Validates patron eligibility and book availability remotely via Graftcode with live RPC telemetry breakdown. |
| **Returns & Fines** | `/returns` | Return processing, automatic fine calculation ($1.00/day overdue), restock triggers, and fine payment settlement. |
| **Analytics** | `/analytics` | Circulation metrics, genre distributions, and latency performance profiles comparing Local (~0.35ms) vs Graftcode RPC (~3.4ms). |
| **Architecture** | `/architecture` | Interactive side-by-side visualization comparing the monolithic baseline and modernized Graftcode microservices. |
| **Modernization** | `/comparison` | Architectural comparison matrix and an interactive **Monolith Baseline Simulator** demonstrating tightly coupled memory mutations. |
| **Settings & Logs** | `/settings` | Modernization Control Center: toggle between Local and Remote execution with zero code changes, view Gateway diagnostics, and inspect live RPC trace logs. |

---

## 5. Getting Started & Setup

### Prerequisites
- Node.js 18+ (tested on Node.js v26.13.0)
- npm 9+

### Installation & Run

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Seed the Persistent Database:**
   ```bash
   node scripts/seed-db.js
   ```

3. **Start the Graftcode Gateway:**
   ```bash
   npm run gateway
   ```
   *(Listens on port 8080 for WebSocket RPC and port 8081 for Vision UI)*

4. **Start the Next.js Web Application:**
   ```bash
   npm run build
   npm start
   ```
   *(Or for development: `npm run dev` on `http://localhost:3000`)*

5. **Run the Test Suite:**
   ```bash
   npm test
   ```

---

## 6. Verification of Key Requirements

- **Monolith Baseline:** Verified in `src/legacy/` and automated tests.
- **Modernized Modules:** Book, Member, and Lending modules implemented as pure stateless classes.
- **Remote Invocations:** Verified over `ws://localhost:8080/ws` with live round-trip latency telemetry.
- **Zero Rewrites:** Dynamic switching between modes demonstrated on `/settings` and via API (`/api/config`).
