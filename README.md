# FlowPilot AI 🚀

> AI-powered workflow automation platform for modern businesses

FlowPilot AI is a production-ready SaaS platform for automating business processes using visual workflow builders and AI processing. Build automations in minutes, connect your existing tools, and let AI handle the complexity.

---

## ✨ Features

- **Visual Workflow Builder** — Drag-and-drop node editor powered by React Flow
- **AI Processing Engine** — Summarization, classification, reply generation, data extraction
- **50+ Integrations** — Gmail, Slack, Telegram, Notion, HubSpot and more
- **Real-time Execution Logs** — Full observability into every workflow run
- **Role-based Auth** — Admin and User roles with JWT authentication
- **Mock AI Mode** — Works without an OpenAI API key out of the box
- **Docker Ready** — One-command deployment with docker-compose

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, TailwindCSS, Framer Motion |
| State | Zustand, React Query (TanStack) |
| Workflow | React Flow |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + bcrypt |
| AI | OpenAI GPT-4o-mini (mock mode available) |
| DevOps | Docker, docker-compose |

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repo
git clone https://github.com/yourname/flowpilot-ai.git
cd flowpilot-ai

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Launch everything
docker-compose up -d

# Seed demo data
docker exec flowpilot_backend npx ts-node prisma/seed.ts
```

Open http://localhost:3000

### Option 2: Local Development

**Prerequisites:** Node.js 20+, PostgreSQL 16+

```bash
# 1. Backend
cd backend
cp .env.example .env        # edit DATABASE_URL
npm install
npx prisma migrate dev
npx prisma db seed          # or: npx ts-node prisma/seed.ts
npm run dev                 # → http://localhost:4000

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                 # → http://localhost:3000
```

---

## 🔑 Demo Credentials

| Role  | Email                  | Password   |
|-------|------------------------|------------|
| Admin | admin@flowpilot.ai     | admin123   |
| User  | demo@flowpilot.ai      | demo1234   |

---

## 📁 Project Structure

```
flowpilot-ai/
├── frontend/                   # Next.js 15 app
│   └── src/
│       ├── app/
│       │   ├── page.tsx        # Landing page
│       │   ├── auth/           # Login / Register
│       │   └── dashboard/      # Protected app
│       │       ├── page.tsx    # Dashboard home
│       │       ├── workflows/  # Workflow CRUD + Builder
│       │       ├── executions/ # Run history
│       │       ├── integrations/
│       │       ├── logs/
│       │       └── settings/
│       ├── components/         # Reusable UI components
│       ├── stores/             # Zustand state stores
│       ├── lib/                # API client, utilities
│       └── types/              # TypeScript types
│
├── backend/                    # Express API
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Demo data seed
│   └── src/
│       ├── main.ts             # Entry point
│       ├── auth/               # Login, register, JWT
│       ├── workflows/          # CRUD + stats
│       ├── executions/         # Execution engine
│       ├── ai/                 # AI service (real + mock)
│       ├── integrations/       # Integration management
│       ├── logs/               # Execution logs
│       └── common/             # Middleware, errors
│
└── docker-compose.yml
```

---

## 🔌 API Reference

### Auth
```
POST /api/auth/register    { name, email, password }
POST /api/auth/login       { email, password }
GET  /api/auth/me          Bearer token required
```

### Workflows
```
GET    /api/workflows           List all (paginated)
GET    /api/workflows/stats     Dashboard stats
POST   /api/workflows           Create workflow + nodes
PUT    /api/workflows/:id       Update workflow
DELETE /api/workflows/:id       Delete workflow
```

### Executions
```
POST /api/executions/run/:workflowId    Trigger workflow
GET  /api/executions                    List executions
GET  /api/executions/:id                Get with logs
```

### AI
```
POST /api/ai/summarize    { text }
POST /api/ai/classify     { text, categories? }
POST /api/ai/reply        { context, tone? }
POST /api/ai/extract      { text }
```

---

## 🤖 AI Mock Mode

By default, the AI service uses **realistic mock responses** — no OpenAI API key needed. To enable real AI:

```env
# backend/.env
OPENAI_API_KEY=sk-your-key-here
AI_MOCK_MODE=false
```

---

## 🗄 Database Schema

| Table | Description |
|-------|-------------|
| `users` | Authentication, roles |
| `workflows` | Workflow definitions |
| `workflow_nodes` | Individual nodes with config |
| `executions` | Run history and status |
| `logs` | Per-node execution logs |
| `integrations` | Connected services |
| `api_keys` | API authentication keys |

---

## 🗺 Roadmap

- [ ] Real-time WebSocket execution progress
- [ ] Workflow templates marketplace
- [ ] Team collaboration (multi-user workspaces)
- [ ] Advanced scheduler (cron expressions)
- [ ] Workflow versioning and rollback
- [ ] Zapier/Make.com import
- [ ] Mobile app (React Native)
- [ ] Custom AI models (Anthropic, Gemini)
- [ ] White-label / self-hosted edition

---

## 📄 License

MIT — use freely for personal and commercial projects.

---

Built with ❤️ using Next.js, Express, Prisma and OpenAI.
