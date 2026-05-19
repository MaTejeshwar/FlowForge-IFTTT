# FlowForge: Visual Workflow e-Learning Automation Engine

FlowForge is a production-grade visual workflow automation SaaS platform (similar to IFTTT or Zapier) designed specifically for digital academies and online e-learning bootcamps. It enables academy administrators to visually construct automated trigger-condition-action pipelines that respond to student events (e.g., submitting a quiz or enrolling in a course) to perform targeted actions (e.g., unlocking advanced course modules, awarding achievement badges, or dispatching customized notification emails).

---

## 🚀 Key Features

- **Interactive Node Canvas Builder (React Flow)**
  - Fully interactive drag-and-drop rule engine powered by `@xyflow/react`.
  - Add custom **Trigger Nodes** (events like `QUIZ_SUBMITTED`, `STUDENT_ENROLLED`).
  - Add custom **Condition Nodes** (branching logic assessing score, course ID, or attendance using operators such as `GREATER_THAN`, `LESS_THAN`, `EQUALS`, and `CONTAINS`).
  - Add custom **Action Nodes** (actions like `SEND_EMAIL`, `UNLOCK_MODULE`, `ADD_BADGE`, `SEND_NOTIFICATION`, and `GENERATE_CERTIFICATE`).
  - Dynamic toolbar supporting visual preset templates (e.g., Student Welcome flow, Quiz Warning alert).
  - Graph control tools including double-click edge removal, delete-key node cleanup, zoom fit-to-view, and canvas minimap.

- **Real-Time Simulation Sandbox**
  - Live debugger built directly into the workflow canvas.
  - Choose mock students/courses to run a step-by-step trace of your active visual graph paths.
  - Interactive terminal log output displaying full trace reports (`INFO`, `WARNING`, `ERROR`) in real-time.

- **Zustand Flow State & History Stack**
  - Integrated Undo/Redo operations for canvas manipulations.
  - Debounced auto-save mechanism synchronizing visual graphs to the database 2 seconds after changes.

- **Robust Traversal & Execution Engine**
  - Traverses the visual DAG using an asynchronous breadth-first search (BFS) routing algorithm.
  - Exponential backoff retry handler (up to 3 attempts) to resolve transient execution failures (e.g., SMTP transport issues).
  - Variable replacement in notifications and emails (e.g., replacing `{{name}}` with student's actual name and `{{score}}` with their score).

- **Global Execution Logs & Analytics**
  - Interactive statistics dashboard with run success/failure charts.
  - Chronological global execution log terminal to trace historical runs and detailed diagnostic warnings.

- **Administration Dashboard & Settings**
  - Secure academy administrator login and signup views via NextAuth.
  - SMTP credential tester panel to verify email configurations.
  - Access-control rules keeping workflow pipelines isolated per tenant.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Core Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Database & ORM**: [Prisma ORM](https://www.prisma.io/) with [SQLite](https://sqlite.org/) (Better-SQLite3 adapter)
- **Visual Editing**: [@xyflow/react](https://reactflow.dev/) (React Flow)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Iconography**: [Lucide React](https://lucide.dev/)
- **Email Transports**: [Nodemailer](https://nodemailer.com/)

---

## 📁 Repository Structure

```
├── prisma/
│   ├── schema.prisma       # SQLite Schema representing Users, Students, Modules, Badges, Runs, Logs
│   └── seed.js             # Seeding script with mock courses, students, and preset flows
├── src/
│   ├── app/
│   │   ├── (dashboard)/    # Layout & pages for /dashboard, /logs, and /settings
│   │   ├── api/            # API endpoints (/workflows, /academy, /auth, /runs)
│   │   ├── login/          # Administrator Login page
│   │   ├── signup/         # Administrator Signup page
│   │   └── page.tsx        # Landing Page with interactive simulator preview
│   ├── components/
│   │   └── workflow/       # WorkflowBuilder, SidebarConfig, SimulationPanel, CustomNodes
│   ├── lib/
│   │   ├── auth.ts         # NextAuth credentials authentication config
│   │   ├── email.ts        # Resend & Nodemailer SMTP transport handlers
│   │   ├── engine.ts       # Asynchronous visual DAG traversal execution core
│   │   └── prisma.ts       # Prisma Client adapter instantiation
│   └── store/
│       └── workflowStore.ts # Zustand store for graph state, history, and auto-save indicators
```

---

## ⚙️ Environment Variables

Copy the `.env.example` file to `.env` and fill in the required variables:

```bash
cp .env.example .env
```

Key environment configurations:
- `DATABASE_URL`: SQLite local connection string (`file:./dev.db`).
- `NEXTAUTH_SECRET`: A secure 32-character string for NextAuth session signing.
- `NEXTAUTH_URL`: The base URL of the local app (`http://localhost:3000` or `http://localhost:3002`).
- `RESEND_API_KEY` (Optional): API key for Resend email service. If omitted or set to `mock`, emails are logged to terminal outputs and run diagnostics.

---

## 🚀 Getting Started & Local Setup

Follow these steps to get a local development instance of FlowForge running:

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up the Database
Generate Prisma client artifacts, run migrations, and populate the database with mock academy students, courses, and example workflows:
```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

### 3. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the port specified in your console) to view the landing page and start creating automation rules.

---

## 🧪 Seeding Details
The database seeding scripts create the following mock entities for sandboxed validation:
- **Courses**:
  1. *Introduction to AI/ML* (Contains modules 1 & 2 unlocked, modules 3 & 4 locked).
  2. *Full-Stack Web Development* (Contains modules 1 & 2 unlocked, modules 3 & 4 locked).
  3. *Advanced Python Programming* (Contains module 1 unlocked, modules 2 & 3 locked).
- **Students**:
  - *Alice Smith* (alice@academy.com): Enrolled in AI/ML & Web Development.
  - *Bob Jones* (bob@academy.com): Enrolled in Web Development.
  - *Charlie Brown* (charlie@academy.com): Enrolled in Advanced Python.
- **Preset Workflow**:
  - **Name**: `Reward High Performers`
  - **Trigger**: Quiz Score Submitted (`QUIZ_SUBMITTED`)
  - **Condition**: Score > 90%
  - **Actions**:
    1. Send Congratulations Email (`SEND_EMAIL`)
    2. Unlock Module 3 of AI/ML Course (`UNLOCK_MODULE`)
