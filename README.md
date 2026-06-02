# Company Management System

A professional SaaS-ready company management platform built with React, Tailwind CSS, Node.js, Express, MongoDB, JWT auth, and role-based access control.

## Project structure

- `backend/`: Express API server, MongoDB connection, auth, HR and attendance routes, middleware, and file upload support.
- `frontend/`: React + Vite application with Redux Toolkit, Tailwind styling, reusable UI components, dashboard pages, and a SaaS landing page.
- `docker-compose.yml`: development container setup for backend, frontend, and MongoDB.
- `docker-compose.prod.yml`: production-ready containers for backend, frontend, and MongoDB.

## Features included

- Secure authentication with JWT and role-based access control.
- Modern onboarding UI with login, registration, and marketing landing page.
- Employee directory with role breakdown and profile drill-down.
- Notifications, projects, attendance, calendar, leave requests, and activity dashboards.
- Shared dashboard tracker for live metrics on each page.
- Production build support and container deployment configuration.

## Local development

1. Install dependencies:
   - `cd backend && npm install`
   - `cd ../frontend && npm install`

2. Copy environment examples:
   - `cd backend && cp .env.example .env`
   - `cd ../frontend && cp .env.example .env`

3. Start the backend and frontend servers:
   - `cd backend && npm run dev`
   - `cd ../frontend && npm run dev`

4. Open the app at `http://localhost:5173`.

## Production build

1. Build the frontend:
   - `cd frontend && npm run build`

2. Serve the built frontend locally:
   - `cd frontend && npm run start`

## Docker deployment

### Development

Use the existing development compose file for local containerized development:

```bash
docker-compose up --build
```

### Production

Use the production compose file for a publish-ready container deployment:

```bash
docker-compose -f docker-compose.prod.yml up --build
```

The production compose file builds the frontend as a static site and serves it through a lightweight container.

## Environment variables

### Backend

Copy `backend/.env.example` to `backend/.env` and provide values for:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `EMAIL_FROM`
- `EMAIL_HOST`
- `EMAIL_PORT`
- `EMAIL_USER`
- `EMAIL_PASS`
- `CLIENT_URL`

### Frontend

Copy `frontend/.env.example` to `frontend/.env` and set:

- `VITE_API_URL=http://localhost:5000/api`

## Publishing notes

- Deploy the backend as a Node service or container.
- Deploy the frontend as a static build on Vercel, Netlify, or a containerized static server.
- Configure the frontend `VITE_API_URL` to point to the deployed backend API.
- Use MongoDB Atlas or a managed MongoDB instance for production data.

## Professional polish

- Added a SaaS-style landing page and footer.
- Added production-ready Docker compose and frontend static build support.
- Added frontend environment examples and Docker ignore files.
- Refined page metadata for better SEO and app presentation.
