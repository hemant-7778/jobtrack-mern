# HireTrack

**Your Career Journey, Organized.**

HireTrack is a MERN job application tracker for keeping application details and progress in one place. This repository contains a React single-page frontend and an Express API backed by MongoDB.

> **Use and security notice:** HireTrack is currently suitable for local demonstration and testing only. Backend authentication and authorization are not implemented. Do not deploy it with sensitive or personal data until access controls and other production security measures are added.

## Project Overview

The frontend provides a dashboard and application-management screens. It communicates with the backend over HTTP using Axios. The backend exposes job-application CRUD endpoints, server-side search/filter/sort/pagination, and aggregate statistics. Mongoose persists application documents in MongoDB.

## Problem Statement

Job seekers often track applications across notes, spreadsheets, and email, making it difficult to keep company details, dates, links, notes, and application status up to date. HireTrack provides one interface to record applications and review their current status.

## Key Features

- **Dashboard and statistics:** Displays backend-calculated totals by status and the latest five applications.
- **Job application management:** Browse applications in a table with company, title, type, location, date, and status.
- **Add, edit, view, and delete:** Create and update records, view their details, and delete them after confirmation.
- **Search and filtering:** Search company names and job titles; filter by status and job type.
- **Sorting and pagination:** Sort by application date and move through backend-paginated results.
- **Application status tracking:** Track Applied, Under Review, Interview Scheduled, Selected, and Rejected applications.
- **Responsive interface:** Sidebar navigation and page layouts adapt to desktop, tablet, and mobile widths.

## Technology Stack

| Area | Technologies |
|---|---|
| Database | MongoDB |
| Backend | Node.js, Express.js, Mongoose |
| Frontend | React, JavaScript, JSX, Vite |
| Frontend routing and requests | React Router, Axios |
| UI icons and styling | React Icons, CSS |
| Linting | Oxlint |
| Backend development runner | Nodemon |

The frontend and backend versions are declared in their respective `package.json` files.

## Project Architecture

```text
Browser
  └── React + Vite application
        └── Axios requests to /api/jobs
              └── Express routes
                    └── Job controller
                          └── Mongoose Job model
                                └── MongoDB
```

The backend follows a routes/controllers/models structure. The frontend is a React SPA whose pages are rendered within a shared layout. The application currently has no user accounts or per-user data ownership.

## Folder Structure

```text
.
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── jobController.js
│   ├── models/
│   │   └── Job.js
│   ├── routes/
│   │   └── jobRoutes.js
│   ├── server.js
│   └── package.json
├── docs/
│   └── CodeZero/
│       ├── Activity1.md
│       ├── Activity2.md
│       ├── Activity3.md
│       ├── Activity4.md
│       └── screenshots/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Application Screenshots

The repository currently contains CodeZero activity evidence, but no captured screenshots of the running HireTrack UI. Replace these placeholders with application screenshots when they are available.

| Screen | Screenshot |
|---|---|
| Dashboard | _Placeholder — add `docs/screenshots/dashboard.png`_ |
| Applications list | _Placeholder — add `docs/screenshots/applications.png`_ |
| Add / Edit application | _Placeholder — add `docs/screenshots/application-form.png`_ |
| Application details | _Placeholder — add `docs/screenshots/application-details.png`_ |

## Backend API Endpoints

The default API base URL is `http://localhost:5000/api/jobs`.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/jobs` | List applications; supports query parameters below |
| `GET` | `/api/jobs/stats` | Return application totals by status |
| `GET` | `/api/jobs/:id` | Get one application by MongoDB ObjectId |
| `POST` | `/api/jobs` | Create an application |
| `PUT` | `/api/jobs/:id` | Update one or more supported application fields |
| `DELETE` | `/api/jobs/:id` | Delete an application |
| `GET` | `/` | Return a simple API welcome response |

The root route currently returns the message `Welcome to JobTrack API!`; the frontend branding is HireTrack.

### List query parameters

`GET /api/jobs` accepts:

| Parameter | Description |
|---|---|
| `search` | Case-insensitive match against company name or job title |
| `status` | Exact status enum value |
| `jobType` | Exact job-type enum value |
| `sort` | Application-date order: `asc` or `desc` (default: `desc`) |
| `page` | One-based page number (default: `1`) |
| `limit` | Page size (default: `10`, maximum: `100`) |

Example:

```text
GET http://localhost:5000/api/jobs?search=designer&status=Applied&sort=desc&page=1&limit=10
```

The list response contains `success`, `message`, `data` (the current page of records), and `pagination` (`totalRecords`, `currentPage`, `totalPages`, and `limit`). The statistics response contains a `data` object with `totalApplications`, `applied`, `underReview`, `interviewScheduled`, `selected`, and `rejected`.

## Database Schema

The Mongoose `Job` model stores these fields:

| Field | Type | Constraints / behavior |
|---|---|---|
| `companyName` | String | Required; trimmed |
| `jobTitle` | String | Required; trimmed |
| `location` | String | Optional; trimmed |
| `jobType` | String | Optional; `Full-time`, `Part-time`, `Internship`, or `Remote` |
| `salary` | String | Optional; trimmed |
| `applicationDate` | Date | Defaults to the current date/time |
| `status` | String | Defaults to `Applied`; `Applied`, `Under Review`, `Interview Scheduled`, `Selected`, or `Rejected` |
| `jobDescription` | String | Optional; trimmed |
| `notes` | String | Optional; trimmed |
| `jobLink` | String | Optional; trimmed |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

Salary is stored as a string, which allows existing values such as `4 LPA` as well as numeric-looking values. The model does not define a user/owner field.

## Installation Requirements

- Windows PowerShell or another terminal.
- Node.js **20.19 or newer in the 20.x line, or 22.12 or newer** (required by the installed Vite version).
- npm.
- A MongoDB instance, either local or hosted, and a connection string accessible to the backend.
- Git, if cloning the repository.

## Backend Setup Instructions

From the repository root, open a PowerShell terminal:

```powershell
Set-Location .\backend
npm install
notepad .env
```

Add local configuration to `backend\.env` (create the file if prompted). This is safe starter content equivalent to a `backend\.env.example`; it contains no credentials:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hiretrack
```

This example uses a local MongoDB server and contains no credentials. If using MongoDB Atlas or another secured database, replace `MONGO_URI` locally with the connection string supplied by your database provider. Do not paste credentials into this README, commit `.env`, or share the connection string.

Start the backend from the `backend` directory:

```powershell
npm run dev
```

The development script runs Nodemon and starts the API on port `5000` by default. `npm start` runs `node server.js`. The backend connects to MongoDB before it begins listening; a failed connection prevents startup.

## Frontend Setup Instructions

Open a second PowerShell terminal at the repository root:

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Vite prints the local frontend URL, normally `http://localhost:5173`.

## Environment Variable Configuration

The backend reads these variables through `dotenv`:

| Variable | Required | Default / example | Purpose |
|---|---|---|---|
| `MONGO_URI` | Yes | `mongodb://127.0.0.1:27017/hiretrack` | MongoDB connection string |
| `PORT` | No | `5000` | Backend HTTP port |

The frontend supports:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `http://localhost:5000/api/jobs` | Backend jobs API base URL |

For a non-default frontend API URL, create `frontend\.env.local` with:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api/jobs
```

Restart the Vite dev server after changing frontend environment variables. Vite variables are included in browser code, so **never put credentials, private keys, or other secrets in `VITE_*` variables**. The root `.gitignore` excludes `.env` and `.env.*` while allowing `.env.example`; the frontend ignore file excludes local environment files. No `.env.example` file is currently included, so the snippets above serve as safe local templates.

## How to Run the Project

1. Install Node.js/npm and make MongoDB available.
2. Configure `backend\.env` with `MONGO_URI` and, optionally, `PORT`.
3. In the first PowerShell terminal, run the backend:

   ```powershell
   Set-Location .\backend
   npm install
   npm run dev
   ```

4. In a second terminal, run the frontend:

   ```powershell
   Set-Location .\frontend
   npm install
   npm run dev
   ```

5. Open the Vite URL printed in the frontend terminal. Keep both terminals running while using the app. Press `Ctrl+C` in each terminal to stop its process.

To clone the repository first:

```powershell
git clone https://github.com/hemant-7778/jobtrack-mern.git
Set-Location .\jobtrack-mern
```

## Testing and Quality Assurance

The frontend exposes these checks:

```powershell
Set-Location .\frontend
npm run build
npm run lint
```

The backend package currently defines `npm start` and `npm run dev`, but no test script. No committed automated frontend or backend test suite is present. Local manual QA has exercised dashboard data, listing/search/filter/sort/pagination, add/edit/details/delete flows, validation, error/empty states, and responsive layouts. Manual checks are not a substitute for an automated regression suite.

## CodeZero Activities

The `docs/CodeZero/` folder documents these CodeZero activities:

1. [Activity 1 — Backend architecture analysis](docs/CodeZero/Activity1.md): MVC layout, API responsibilities, persistence, validation, and security considerations.
2. [Activity 2 — Code Graph and dependency analysis](docs/CodeZero/Activity2.md): backend import relationships and create/update request flows.
3. [Activity 3 — CRUD operations analysis](docs/CodeZero/Activity3.md): CRUD endpoints, validation, error handling, and Postman testing guidance.
4. [Activity 4 — Security analysis](docs/CodeZero/Activity4.md): read-only frontend/backend review, confirmed findings, risks, and recommendations.

The activity reports include their analysis scope and learning outcomes; screenshot evidence is stored under `docs/CodeZero/screenshots/`.

## Security Considerations

- **Authentication and authorization are not implemented.** The API has no login, user ownership, or per-user access checks. Anyone who can reach the API may be able to read, create, update, or delete application records.
- **CORS is unrestricted:** the backend uses `cors()` without an origin allowlist. CORS is not authentication and does not prevent non-browser clients from calling the API.
- **No API rate limiting or security-header middleware is configured.**
- **MongoDB access is deployment-dependent.** Use a least-privilege database user, TLS where appropriate, and a restricted network/IP allowlist. Keep connection strings private.
- **The database configuration overrides DNS resolvers** with public Google DNS addresses; review this behavior against the deployment environment's DNS policy.
- **Backend validation is not comprehensive:** writable fields and enum values are checked, but the schema does not define field-length limits and the backend does not validate job-link protocols. The frontend restricts job links to HTTP(S), but backend validation should also be added before deployment.
- **Secrets:** `.env` is ignored by Git. Check repository history and hosting settings separately; `.gitignore` alone cannot remove secrets that were committed previously.
- React renders provided values as text, and the details page restricts external job links to HTTP(S) and uses `rel="noopener noreferrer"`. These protections do not replace backend access controls.

**Deployment guidance:** Treat this project as a local demonstration, not a production service for sensitive data. Implement authentication, authorization, user-scoped records, restricted CORS, rate limiting, security headers, and stronger server-side input validation before exposing the API to untrusted users.

## Future Enhancements

Potential follow-up work, not currently implemented:

- Add authentication, user accounts, and per-user application ownership.
- Restrict CORS to known frontend origins and add rate limiting/security headers.
- Expand backend validation, including field lengths and URL protocol checks.
- Add automated unit, API integration, and frontend end-to-end tests.
- Capture and add current application screenshots.
- Add deployment documentation and production configuration guidance.

## Author Information

**Repository maintainer:** [@hemant-7778](https://github.com/hemant-7778)  
**Repository:** [hemant-7778/jobtrack-mern](https://github.com/hemant-7778/jobtrack-mern)

