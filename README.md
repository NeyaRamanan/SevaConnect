# SevaConnect – Premium Frontend Upgrade

This update preserves the existing React + Vite frontend and FastAPI backend contract.

## Run the backend
Open a terminal:
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m uvicorn main:app --reload
```
If the virtual environment already exists, do not recreate it.

## Run the frontend
Open a second terminal:
```powershell
cd frontend
npm run dev
```
Open http://localhost:5173

## What's included in this frontend phase
- Premium responsive workspace layout and sidebar navigation
- Overview dashboard and three-step journey
- Eligibility form still calls the existing `POST /check-eligibility` endpoint
- Results cards and session-only save interaction
- AI assistant chat interface (clearly marked as a demo; live AI backend is not connected yet)
- Document readiness checklist with progress
- Personal dashboard summary
- English, Hindi and Tamil interface copy for the main hero text and language selector

## Important limitations
- Existing backend scheme records are fictional demo data.
- State is collected by the current backend but is not yet used in matching.
- AI chat replies are placeholder demo replies. No AI provider or API key is connected yet.
- Saved schemes and document checklist are in-memory only and reset when the page reloads.
- No official government application status is retrieved.
- Never enter Aadhaar numbers, bank credentials, or sensitive identity information in this demo.

## Next implementation phases
1. Improve backend eligibility explanations and verified scheme data structure.
2. Add a grounded AI assistant endpoint using verified sources and source citations.
3. Persist saved schemes and checklist with a user account or secure local persistence.
4. Add full multilingual translations and accessible voice input/output.
