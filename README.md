"# CloudOps

CloudOps is a MERN-stack cloud resource management platform.

## Project structure

- `client/` - React 19 + Vite frontend
- `server/` - Node.js + Express + MongoDB backend

## Backend

The backend runs at `http://localhost:5000`.

Required environment variables should be stored in `server/.env`:

- `PORT`
- `CLIENT_URL`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

Do not commit real credentials.

Start the backend:

```bash
cd server
npm install
npm run dev
```

## Frontend

The frontend runs at `http://localhost:5173`.

Copy `client/.env.example` to `client/.env` and keep `VITE_API_URL` set to:

```text
http://localhost:5000/api
```

Start the frontend:

```bash
cd client
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Authentication

The frontend stores the JWT in `sessionStorage` under `cloudops_token`.

`sessionStorage` limits persistence to the browser tab session and reduces exposure compared with `localStorage`, but it is still accessible to JavaScript running in the origin. The frontend therefore does not protect against a successful XSS attack. Do not store plaintext credentials or JWT secrets in frontend code, and use short-lived tokens with a secure production cookie strategy where stronger browser-session security is required.

## API integration

The centralized Axios client is in `client/src/services/api.js`. It applies the bearer token and clears the session when the backend returns HTTP 401.

Supported resource endpoints:

- `POST /api/resources`
- `GET /api/resources`
- `GET /api/resources/:id`
- `PUT /api/resources/:id`
- `DELETE /api/resources/:id`

## Frontend architecture

- `components/layout/` - application shell and navigation
- `components/dashboard/` - dashboard cards and charts
- `components/resources/` - resource table, forms, filters and dialogs
- `components/common/` - shared loading, error, empty and route components
- `context/` and `hooks/` - authentication state and React hooks
- `services/` - centralized Axios and API modules
- `pages/` - route-level screens
- `utils/` - constants and formatting helpers

## Phase 5: Monitoring, incidents, alerts and administration

Phase 5 adds:

- MongoDB monitoring snapshots
- Incident creation, assignment, status changes and resolution
- Application-generated alerts
- Administrative dashboard and user management
- System-wide activity logs
- Frontend monitoring, incident, alert, admin and activity pages

### Monitoring architecture

Monitoring is implemented through `Monitoring` snapshots associated with a resource. The monitoring service currently generates clearly marked simulated CPU, memory, disk and network metrics. These values must not be interpreted as actual AWS, Azure or GCP telemetry.

When a simulated metric exceeds its configured threshold, a deduplicated alert is created for the resource owner. When utilization returns below the threshold, the active condition is closed to prevent repeated duplicate alerts.

Real provider integrations can replace `monitoringService.js` without changing the API contract.

### Incident workflow

Incidents are associated with a resource and have severity, status and category values. Regular users can access incidents they created or were assigned. Administrators can access all incidents. Assignment and status changes are validated against the authenticated user and database role.

### Alert workflow

Alerts are recipient-scoped. Users can list, read and mark all alerts within their recipient scope. Administrator read-all behavior is restricted to backend admin authorization.

All generated alerts explicitly identify the `Simulated` source until a real provider notification integration is implemented.

### Admin security

Admin APIs use backend JWT authentication plus `adminOnly` middleware. Normal users cannot call admin endpoints or change roles. The server also prevents an administrator from changing their own role or status and prevents demotion/deactivation of the final active administrator.

User responses exclude password fields.

### Activity logs

The activity system records authentication, resource, incident and role operations. It stores the actor, action, description, entity type and entity ID. Passwords, JWTs and API credentials are not included.

### Phase 5 API endpoints

- `GET /api/monitoring`
- `GET /api/monitoring/:resourceId`
- `GET /api/monitoring/:resourceId/history`
- `POST /api/incidents`
- `GET /api/incidents`
- `GET /api/incidents/:id`
- `PUT /api/incidents/:id`
- `PATCH /api/incidents/:id/status`
- `PATCH /api/incidents/:id/assign`
- `GET /api/alerts`
- `PATCH /api/alerts/:id/read`
- `PATCH /api/alerts/read-all`
- `GET /api/admin/dashboard`
- `GET /api/admin/users`
- `GET /api/admin/users/:id`
- `PATCH /api/admin/users/:id/role`
- `PATCH /api/admin/users/:id/status`
- `GET /api/activity`
- `GET /api/activity/:id`

## Verification status

Executed:

- Backend JavaScript syntax checks
- Frontend production build
- Frontend Oxlint scan
- Backend health check
- Unauthorized resource and monitoring request checks
- MongoDB connection startup

Not yet executed:

- Automated browser workflows
- Authenticated CRUD integration tests
- Monitoring history and duplicate-alert tests
- Incident authorization tests
- Admin role/status tests
- Activity visibility tests
- Mobile viewport automation
