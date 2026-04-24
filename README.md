# SkillBridge

SkillBridge is an AI-powered skill gap analyzer that helps students identify missing skills, recommends courses, and builds personalized learning roadmaps based on their targeted job roles. 

This repository has been structured into separate `frontend` and `backend` codebases:

## 1. Frontend
The frontend is built with React and Vite. It contains all the UI code, dashboard components, and form logic.

### To run the frontend
1. Open a terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```

## 2. Backend
The backend is a lightweight FastAPI Python server. It securely interfaces with the Gemini AI API so that your API keys are not exposed to the browser.

### To run the backend
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set your Gemini API key as an environment variable:
   ```bash
   # On Windows (Command Prompt):
   set GEMINI_API_KEY=your-api-key-here
   # On Windows (PowerShell):
   $env:GEMINI_API_KEY="your-api-key-here"
   # On Mac/Linux:
   export GEMINI_API_KEY=your-api-key-here
   ```
5. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```

## Setup Notes
- The React App (`frontend/src/App.jsx`) has been modified to send HTTP POST requests to the FastAPI backend instead of calling the Gemini API directly.
- Ensure both the frontend (typically port 5173) and backend (port 8000) are running simultaneously for the app to function.
