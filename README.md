# NexusOps AI ⚡
### Autonomous Multi-Agent Enterprise Operations & Incident Orchestrator
**Theme**: Agentic AI & Intelligent Systems  
**Live Demo**: [http://localhost:3000](http://localhost:3000) (Local Active Server) | **Backend**: [http://localhost:5000](http://localhost:5000)

---

## 🏆 Project Overview
Modern enterprise organizations face severe **operational paralysis**: incident triage, customer escalations, and cross-system workflows are fragmented across disconnected systems (CRMs, payment processors, Kubernetes pods, log streams). Human operators spend 35%+ of their time manually copy-pasting context, while unconstrained LLMs cannot be trusted with write permissions or company funds.

**NexusOps AI** solves this problem through a decentralized **5-Agent Collaborative Swarm** powered by **Google Gemini**. The swarm autonomously ingests natural language goals, breaks them into Directed Acyclic Graphs (DAGs), queries enterprise databases and logs, performs causal root cause analysis, and safely executes remediation—with a strict **Human-in-the-Loop (HITL) Policy Gate** whenever financial or infrastructure risk thresholds are exceeded.

---

## 🚀 Key Features & Differentiators

1. **Decentralized 5-Agent Collaborative Mesh**:
   - **Nexus Orchestrator (Planner)**: Goal decomposition & dynamic DAG sequencing.
   - **DataOps Agent (Signal Extractor)**: Telemetry, database queries, and CRM triage.
   - **Root Cause Analyst (Reasoning)**: Deep causal diagnosis powered by Google Gemini.
   - **Policy Sentinel (Guardrail)**: Continuous compliance & blast-radius risk evaluation (0-100).
   - **ToolRunner Agent (Action Dispatcher)**: Sandboxed execution of production APIs.

2. **Human-in-the-Loop (HITL) Safety Gate**:
   - If an agent proposes a high-risk action (e.g. refunding > $500 or restarting a Tier-1 pod), the swarm **gracefully pauses at the checkpoint**.
   - Displays blast-radius analysis and evidence to the operator for 1-click authorization or abort.

3. **Real-Time Server-Sent Events (SSE) Stream**:
   - Live streaming terminal log of agent thought traces, tool invocations, and confidence metrics.

4. **Interactive Agent Mesh Visualizer**:
   - High-tech, dark-mode visual graph showing active thinking halos, handoff pathways, and state transitions.

5. **Pre-Built Enterprise Scenarios**:
   - 💳 *Stripe EMEA Gateway 504 Outage & Auto-Compensation* (High-Risk, HITL Protected).
   - 📦 *Warehouse Supply Chain SLA Breach* (Low-Risk, 100% Autonomous).
   - ☸️ *Kubernetes Netty Pod Heap Memory Leak Mitigation* (High-Risk, Pod Reload).
   - 🎯 *Custom Mission Mode*: Enter ANY natural language enterprise goal!

---

## 🛠 Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS, Lucide React, Canvas-Confetti, Axios |
| **Backend** | Node.js, Express.js, Server-Sent Events (SSE) |
| **Security & Auth** | JSON Web Tokens (JWT), bcryptjs password hashing, Zod schema validation |
| **Database** | SQLite (`sql.js`) with automatic schema initialization and enterprise seed data |
| **Artificial Intelligence** | Google Gemini API (`@google/generative-ai`) + Dual-Engine Autonomous Fallback Swarm |
| **Deployment** | Vercel (Frontend), Render / Railway (Backend), GitHub Actions |

---

## 🏗 System Architecture

```
                                  [ User / Operator ]
                                          │
                                          ▼
                       [ NexusOps React + Vite Front-End ]
                                (Dashboard / Studio)
                                          │
                    ┌─────────────────────┴─────────────────────┐
                    ▼ (REST API)                                ▼ (SSE Event Stream)
       [ Express.js Backend Server ]               [ Live Swarm Stream Manager ]
                    │
         ┌──────────┴──────────┐
         ▼                     ▼
    [ JWT + Zod ]        [ SQLite DB ]
  (Auth & Security)   (Tickets/Logs/State)
         │
         ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │               NEXUSOPS MULTI-AGENT SWARM ENGINE                │
 │                                                                 │
 │   1. Nexus Orchestrator (Decomposes Goal -> DAG Steps)          │
 │   2. DataOps Agent (Queries CRM, Cloud Metrics, Ledger)         │
 │   3. Root Cause Analyst (Gemini Causal Inference)               │
 │   4. Policy Sentinel (Risk Score & Guardrail Check)             │
 │         ├── If Risk > 70 ──► [ PAUSE: Human-in-the-Loop Gate ]  │
 │         └── If Risk <= 70 ──► [ APPROVED ]                      │
 │   5. ToolRunner Agent (Executes APIs, Restarts, Refunds)        │
 └─────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Quickstart Guide (Run Locally in 60 Seconds)

### 1. Clone & Setup
```bash
git clone https://github.com/your-username/nexusops-ai.git
cd nexusops-ai
```

### 2. Start Backend & Database
```bash
cd backend
npm install
npm run dev
```
*Backend runs on `http://localhost:5000` with pre-seeded database.*

### 3. Start Frontend Console
```bash
cd ../frontend
npm install
npm run dev
```
*Open `http://localhost:3000` in your browser.*

---

## 🔑 Pre-Seeded Hackathon Evaluator Credentials
You can log in with one click on the Sign-In page using the built-in demo buttons:
- **Lead Operations (Admin)**: `admin@nexusops.ai` / `password123`
- **SRE Operator**: `operator@nexusops.ai` / `password123`

---

## 🧪 Automated Integration Tests
The repository includes automated end-to-end integration tests:
```bash
cd backend
node tests/api.test.js
```
**Test Results**:
```
🧪 Starting NexusOps AI Backend Integration Tests...
[PASS] Health check: status 200 (HEALTHY)
[PASS] Login seeded admin: status 200 (token received)
[PASS] Authenticated profile: status 200 (Sarah Chen (Lead Ops))
[PASS] Agent squad count: 5 agents active
[PASS] System stats: MTTR reduction 94.2%, Autonomous rate 100%
[PASS] Launch scenario: missionId msn_0b416695
⏳ Waiting for Agent Swarm execution...
[PASS] Mission state: status IN_PROGRESS, tasks created: 5

🎉 ALL INTEGRATION TESTS PASSED WITH 100% SUCCESS!
```

---

## 📁 Repository Structure
```
├── backend/
│   ├── src/
│   │   ├── config/ (SQLite db, seed data)
│   │   ├── models/ (dbSchema, tables)
│   │   ├── middleware/ (JWT auth, Zod validation, error handler)
│   │   ├── agents/ (orchestrator, geminiClient, multi-agent logic)
│   │   ├── tools/ (toolRegistry, CRM tools, cloud metrics, billing)
│   │   ├── controllers/ (auth, mission, system controllers)
│   │   └── routes/ (REST API endpoints)
│   ├── tests/ (automated API test suite)
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/ (AgentMeshVisualizer, LiveReasoningStream, HitlApprovalModal)
│   │   ├── pages/ (Dashboard, MissionStudio, MissionDetail, Agents, AuditLogs)
│   │   ├── context/ (AuthContext)
│   │   └── services/ (Axios API client)
│   └── index.html
├── postman/
│   └── NexusOps_API_Collection.json (Postman/Bruno API test collection)
├── PROBLEM_STATEMENT.md
├── SOLUTION_DESCRIPTION.md
├── DEPLOYMENT_GUIDE.md
├── DEMO_SCRIPT.md
├── vercel.json
├── render.yaml
└── README.md
```

---

## 🌐 Submission Links
- **GitHub Repository**: Complete Source Code
- **Deployment Guide**: [DEPLOYMENT_GUIDE.md](file:///c:/Users/matta/OneDrive/Desktop/Projects/Agentic%20AI%20&%20Intelligent%20Systems/DEPLOYMENT_GUIDE.md)
- **Problem Statement**: [PROBLEM_STATEMENT.md](file:///c:/Users/matta/OneDrive/Desktop/Projects/Agentic%20AI%20&%20Intelligent%20Systems/PROBLEM_STATEMENT.md)
- **Solution Description**: [SOLUTION_DESCRIPTION.md](file:///c:/Users/matta/OneDrive/Desktop/Projects/Agentic%20AI%20&%20Intelligent%20Systems/SOLUTION_DESCRIPTION.md)
- **3-5 Min Demo Video Script**: [DEMO_SCRIPT.md](file:///c:/Users/matta/OneDrive/Desktop/Projects/Agentic%20AI%20&%20Intelligent%20Systems/DEMO_SCRIPT.md)

---
*Built with ❤️ for the Agentic AI & Intelligent Systems Hackathon.*
