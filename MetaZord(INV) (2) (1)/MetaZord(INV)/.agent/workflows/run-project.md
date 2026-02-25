---
description: How to run and manage the ASTAR-X Health System (React + Flask)
---

### Prerequisites
1. Install **Node.js** (v18 or higher)
2. Install **Python 3.x**
3. SQLite is built into Python.

### 1. Start the Backend (API Server)
Run the following commands in the root directory:
```bash
pip install -r requirements.txt
python app.py
```
*The API will be available at `http://127.0.0.1:5000`*

### 2. Start the Frontend (React)
Open a **new terminal** and run:
```bash
cd astarx-frontend
npm install  # (Only if not already installed)
npm run dev
```
*Access the modern UI at `http://localhost:5173`*

### 3. Features
- **Modern UI**: Full React frontend with Glassmorphic design.
- **AI Vision**: OCR integration for medicine extraction.
- **Safety Engine**: Real-time drug interaction checking.
- **Live Sync**: Inventory updates instantly reflect across modules.

### 4. System Logic
- **Backend**: Flask (API only)
- **Frontend**: React + Vite
- **Database**: SQLite (`astarx.db`)
- **Port Proxying**: Vite is configured to proxy `/api` calls to port 5000 automatically.
