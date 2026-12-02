# Deployment Guide: NexusOps AI

This guide provides instructions for deploying **NexusOps AI** to cloud platforms (Vercel + Render / Railway), as well as running locally.

---

## Architecture Overview
- **Frontend**: React + Vite SPA (Deployed on **Vercel** or **Netlify**)
- **Backend**: Node.js + Express API (Deployed on **Render**, **Railway**, or **Fly.io**)
- **Database**: SQLite (Zero-config, persisted on disk) or Supabase / PostgreSQL
- **AI Engine**: Google Gemini API via Backend environment variable `GEMINI_API_KEY`

---

## 1. Local Development (Instant Running)

Both servers are already configured and running locally:
- **Frontend App**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`
- **Health Check**: `http://localhost:5000/health`

### Starting manually from root:
```bash
# Start backend
cd backend
npm install
npm run dev

# In a second terminal, start frontend
cd frontend
npm install
npm run dev
```

### Pre-seeded Demo Credentials:
- **Lead Ops / Admin**: `admin@nexusops.ai` / `password123`
- **SRE Operator**: `operator@nexusops.ai` / `password123`
- *(Or simply click the "1-Click Evaluator Login" button on the Sign-In page!)*

---

## 2. Deploying Backend to Render.com

1. Sign in to [Render](https://render.com/).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Under **Environment Variables**, add:
   ```env
   NODE_ENV=production
   PORT=5000
   JWT_SECRET=super_secret_nexusops_jwt_key_2026_hackathon_agentic_ai
   GEMINI_API_KEY=your_google_gemini_api_key_here
   ```
6. Click **Create Web Service**. Your backend will be deployed at `https://nexusops-backend.onrender.com`.

---

## 3. Deploying Frontend to Vercel

1. Sign in to [Vercel](https://vercel.com/).
2. Click **Add New...** -> **Project**.
3. Import your GitHub repository.
4. Set the following settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Under **Environment Variables**, set:
   ```env
   VITE_API_BASE_URL=https://nexusops-backend.onrender.com
   ```
   *(Replace with your actual Render backend URL)*
6. Click **Deploy**. Your frontend is now live globally!

---

## 4. Verification Checklist
- [x] Backend responds with HTTP 200 at `/health`.
- [x] Authentication issues valid JWT tokens with bcrypt validation.
- [x] Pre-configured scenarios trigger multi-agent tasks and SSE streaming.
- [x] Policy Sentinel successfully gates high-risk missions for Human-in-the-Loop decision.
- [x] Audit logs record all actions in database.
