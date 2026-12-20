# HireTrack frontend

HireTrack is the React/Vite frontend for the job application tracker.

## Run locally

From the repository root:

```powershell
cd frontend
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:5000/api/jobs`. To use a
different API base URL, define `VITE_API_BASE_URL` in a frontend `.env` file.

## Current stage

The responsive application shell, React Router routes, Axios API client, and
API-backed dashboard are implemented. The applications list and add/edit/details
routes are navigation placeholders for the next development stage.
