# Autonomous AI Agent DOCX Generator — 60-Minute Build Challenge

This repository contains the complete, production-ready implementation for the **Python AI Engineer Autonomous Agent Build Challenge**. 

It includes a fully functional dynamic UI sandbox (React + Vite) and a complete backend that can run in two modes:
1. **Full-Stack UI Mode (Node.js/TypeScript + Gemini SDK)**: A complete, beautiful web interface to trigger, visualizes step-by-step progress, inspect code live, and download styled `.docx` files.
2. **Native Python API Mode (FastAPI + python-docx + google-generativeai)**: A clean Python microservice implementing the exact specifications of the challenge.

---

## 🛠️ Architecture Overview

The system implements an autonomous **Plan-Execute-Reflect-Compile** loop:
1. **Deconstruction & Planning**: Takes a vague user prompt and decomposes it into 3 to 4 detailed chapter outlines.
2. **Autonomous Execution**: Generates extensive, dense, and professional prose for each chapter.
3. **Critic-Reflection (Our Mandatory Improvement)**: Reviews the generated drafts, scores them out of 100, critiques them, and automatically performs a high-fidelity refinement pass to inject tactical metrics, precise SLAs, and detailed tables.
4. **Professional DOCX Compilation**: Formats the text into Microsoft Word (.docx) documents with a polished slate-indigo typographical scale and structured layout metadata.

---

## 🚀 How to Run the Native Python FastAPI Backend

Follow these steps to run the native Python codebase locally in **VS Code** (using PowerShell or Command Prompt).

### Step 1: Clone or Open the Workspace in VS Code
Open VS Code, select **File -> Open Folder...**, and select this project directory.

### Step 2: Set Up a Python Virtual Environment
Creating a virtual environment ensures dependencies do not conflict with other system packages.

**In Windows PowerShell:**
```powershell
# Create the virtual environment
python -m venv venv

# Set execution policy to allow script activation (run as Administrator if needed)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process

# Activate the virtual environment
.\venv\Scripts\Activate.ps1
```

**In macOS / Linux Terminal:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Required Dependencies
Install the required libraries listed in `requirements.txt`:
```powershell
pip install -r requirements.txt
```

### Step 4: Configure Environment Variables
Create a `.env` file in the root of your project directory (or copy `.env.example`) and append your Google Gemini API Key:
```powershell
# Create a .env file (PowerShell)
New-Item -Path .env -ItemType File

# Add your Gemini Key
Add-Content -Path .env -Value "GEMINI_API_KEY=your_actual_gemini_api_key_here"
```

### Step 5: Run the FastAPI Server
Start the Uvicorn dev server binding to port `8000` (so it doesn't conflict with the port `3000` web server):
```powershell
python main.py
```
*Note: If you run `python main.py`, it will start on port `3000` by default. You can also start it directly via uvicorn:*
```powershell
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### Step 6: Test the API Endpoint
You can test the autonomous agent via PowerShell or cURL:

**Using PowerShell (Standard Request):**
```powershell
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/agent" `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"request": "Draft an extensive Business Case and Marketing Proposal for our new AI-powered smart coffee brewer named Barista-AI."}'
```

**Using PowerShell (Complex Request):**
```powershell
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/agent" `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"request": "Write a deep, technically rigorous Software Engineering Specification for an offline-first decentralized note-organizer. Design a local CRDT sync outline."}'
```

---

## ⚡ How to Run the Full-Stack UI & Sandbox

If you want to run the React Web UI + Express server proxy locally:

1. **Install Node.js dependencies**:
   ```bash
   npm install
   ```
2. **Start the development workspace**:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:3000` to interact with the full sandbox.
