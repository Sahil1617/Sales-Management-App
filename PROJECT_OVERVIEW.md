Project: Admark Sales Management App

Overview
- A full-stack web application for managing sales teams, journeys, attendance, companies, and reporting.
- Backend: Node.js/Express with route modules, controllers, middleware for auth/roles, and utility services (email). Data models are in backend/models (e.g., User, SalesJourney). Server exposes RESTful APIs.
- Frontend: React (Vite) single-page application with pages for Admin, Manager, and Sales members. Uses axios-based API client with JWT auth header.

Architecture
1) Backend (Express)
- server.js boots the Express app, registers middleware, routes under /api paths, and handles errors.
- Routes in backend/routes/ map HTTP endpoints to controller handlers and protect them with auth/role middleware:
  - authRoutes.js: authentication and password flows (login, signup, OTP/forgot/reset).
  - userRoutes.js, managerRoutes.js, adminRoutes.js: role-specific administrative operations (managing users, teams, etc.).
  - salesJourneyRoutes.js: CRUD and operational endpoints for sales journeys (start, attendance, feedback, close, stats, quotes).
- Controllers in backend/controllers/ implement the business logic for each endpoint (e.g., authController.js handles login/OTP email, adminController.js aggregates admin stats and management operations).
- Middleware in backend/middleware/ adds cross-cutting concerns:
  - authMiddleware.js: verifies JWT (protect), enforces role requirements (salesOnly, managerOnly, admin-only ensures proper access).
- Models in backend/models/ define data schemas (e.g., SalesJourney.js for storing journeys: start/end locations, check-ins, feedback, quotes; User.js with roles: admin, manager, sales).
- Utilities in backend/utils/ supply shared services (emailService.js for transactional emails such as OTP delivery).

2) Frontend (React + Vite)
- Entry in frontend/src/main.jsx renders <App /> and sets up global styles (index.css) and router.
- App.jsx defines client-side routing and shared layout. Sidebar.jsx provides navigation and logout.
- Pages in frontend/src/pages/ represent role-specific views:
  - Admin: AdminLayout.jsx (dashboard with stats and company list), AdminManagers.jsx (managers and teams).
  - Manager: ManagerDashboard.jsx (summary, members management, per-member report), ManagerMemberReport exported page.
  - Sales: SalesDashboard.jsx (create journeys, mark attendance, close meet, feedback, quotes, routing visualization).
  - Common: Members.jsx (list/search members, live location modal), MemberReport.jsx, Reports.jsx, Companies.jsx, HomePage.jsx.
  - Auth: Login.jsx, Signup.jsx, ResetPassword.jsx, ForgotPassword.jsx.
- API client in frontend/src/api/index.js exports an axios instance and helper setToken(token) that injects JWT Authorization headers.

Data Flow
- Authentication
  1) User logs in via /api/auth/login from Login.jsx.
  2) Backend verifies credentials, issues JWT.
  3) Frontend stores token in localStorage and calls setToken(token) to attach it to subsequent API requests.
  4) Protected routes/middleware verify token (protect) and role guards (admin/manager/sales) restrict access.

- Users and Roles
  - Roles include: admin, manager, sales member.
  - adminRoutes and adminController enable admin-only operations; managerRoutes and associated controllers cover team assignment and reporting; sales-only operations include journey and attendance features.

- Sales Journey Workflow (SalesDashboard.jsx + salesJourneyRoutes.js)
  1) Create a journey with start/end details and intent via POST /api/sales-journey.
  2) Mark attendance (check-in) during the day; frontend captures geolocation and sends to backend endpoint (PATCH/POST under /api/sales-journey/:id/attendance).
  3) Add feedback about the meeting and generate quotes; QuoteForm and FeedbackForm call backend endpoints to persist data.
  4) Close the meeting (PATCH /api/sales-journey/:id/close). Journey cards update status.
  5) The dashboard aggregates stats (totals, conversions, revenue). Helpers in salesJourneyRoutes support current month/week ranges and price estimation.

- Companies and Members
  - Companies.jsx fetches a list of companies and allows drilling into details via a modal.
  - Members.jsx lists all members with live location modal for quick tracking; manager/admin can delete members.
  - AdminManagers.jsx manages managers and their sales teams; ManagerDashboard.jsx allows managers to assign/unassign members and view summarized performance.

- Email/OTP
  - authController uses emailService.sendEmail to send OTP for verification/reset flows.

Key Files
- backend/server.js: App bootstrap and route registration.
- backend/middleware/authMiddleware.js: JWT verification and role guards.
- backend/routes/*.js: HTTP endpoints.
- backend/controllers/*.js: Request handlers and business logic.
- backend/models/*.js: Data schemas.
- backend/utils/emailService.js: Email transport and sendEmail.
- frontend/src/api/index.js: Axios client and setToken.
- frontend/src/components/Sidebar.jsx: Navigation and logout handler.
- frontend/src/pages/*: Views and feature logic.

Running Locally
- Backend
  1) cd backend
  2) npm install
  3) Configure environment variables (e.g., MONGODB_URI, JWT_SECRET, EMAIL transport config) via .env.
  4) npm start (or nodemon) to run server on e.g., http://localhost:5000.
- Frontend
  1) cd frontend
  2) npm install
  3) npm run dev to start Vite dev server (default http://localhost:5173).
- Ensure frontend .env contains VITE_API_BASE pointing to backend URL. The axios client should use this base URL.

Security
- JWT-based authentication with Authorization: Bearer <token>.
- Route-level role checks in middleware to prevent unauthorized access.
- Sensitive tokens and keys are read from environment variables and not committed.

Notable UI/UX Behaviors
- React functional components across pages; heavy use of hooks (useState, useEffect, useNavigate, useParams).
- SalesDashboard integrates Leaflet (map) for routing/markers and provides quick actions on each journey card.
- Modals for details, confirmations, and live location.

Extensibility
- Add new endpoints by creating controller methods and wiring them in a route file with proper middleware.
- Add new pages/views by creating components under pages/ and updating App.jsx routes.
- Centralize shared utilities in frontend/src/api and backend/utils.

Error Handling
- Backend controllers send proper status codes and JSON messages.
- Frontend catches API errors and shows user-friendly toasts/alerts; long-running actions show loading states.

Data Model Sketch (inferred)
- User: { name, email, passwordHash, role: 'admin'|'manager'|'sales', managerId?, team? }
- SalesJourney: { userId, start, end, intent, attendance: [{ time, lat, lng }], feedback, quote, status, createdAt }

Deployment Notes
- Serve frontend as static build (npm run build) behind a reverse proxy, point to backend API.
- Configure environment variables for production.
- Use process managers (PM2) and monitoring/logging for backend.
