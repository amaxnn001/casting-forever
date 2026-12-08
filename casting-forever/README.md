# Casting Forever — Full-Stack 3D Casting, Maternity & Newborn Studio Website

A complete full-stack web application built with **React + Vite** (frontend), **Node.js + Express** (backend API), and **SQLite (`node:sqlite`)** (persistent database).

## Prerequisites
- **Node.js v22.5+ or v24+** (uses built-in `node:sqlite`, no native build tools required)
- **npm** (comes with Node.js)

## How to Run Locally (Step-by-Step)

1. Extract `casting-forever.zip` to any folder on your computer.
2. Open a terminal inside the extracted `casting-forever` folder:
   ```bash
   cd path/to/casting-forever
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the full-stack server (serves both Frontend & Backend API):
   ```bash
   npm start
   ```
5. Open your browser and visit:
   **http://localhost:5050**

### Development Mode (Hot Reload)
- Terminal 1 (Backend API on port 5050): `npm start`
- Terminal 2 (Vite Dev Server on port 5173): `npm run dev:client`
- Open **http://localhost:5173**

## Studio Admin Portal Credentials
Click **"Studio Admin"** in the navbar or footer:
- **Email:** `admin@castingforever.in`
- **Password:** `Casting@2026`

## Ready-to-Use Cloud Deployment Files Included
- **Render (`render.yaml`):** Push to GitHub and connect on Render Blueprint (`NODE_VERSION=24`, `npm install && npm run build`, `npm start`).
- **Railway (`railway.json` + `Dockerfile`):** Auto-deploys Node 24 container with healthcheck `/api/health`.
- **Docker / VPS (`Dockerfile`):**
  ```bash
  docker build -t casting-forever .
  docker run -p 5050:5050 -e JWT_SECRET=your-secret casting-forever
  ```
