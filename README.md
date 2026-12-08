# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

---

## SwiftParcel – Courier Booking & Tracking System (ITUE301 Set A)

### API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`, password hashed with `bcrypt`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate customer/agent and issue a `1h` JWT |
| `GET` | `/api/v1/hubs` | Public | List all courier hubs |
| `PATCH` | `/api/v1/hubs/:id` | Agent (`authGuard`, `authorize('agent')`) | Toggle a hub's `isOperational` flag |
| `POST` | `/api/v1/parcels` | Customer (`authGuard`, `authorize('customer')`, `validateParcel`) | Book a parcel against an operational hub with server-side charge & tracking ID |
| `GET` | `/api/v1/parcels/my` | Customer (`authGuard`, `authorize('customer')`) | Fetch authenticated customer's parcels sorted newest first (`originHubId` populated) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Parcel Owner (`authGuard`) | Cancel a parcel owned by `req.user.id` when status is `booked` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent (`authGuard`, `authorize('agent')`) | Advance parcel status along `['booked', 'in-transit', 'out-for-delivery', 'delivered']` |

> **Status Advancement Note (`PATCH /api/v1/parcels/:id/status`)**: Accepts either an explicit JSON body `{ "status": "<nextStatus>" }` or an empty body (which automatically advances to `FLOW[currentIndex + 1]`). Skipped, backward, unknown, or terminal (`delivered`/`cancelled`) transitions return `400`.

### Middleware Responsibilities

| Middleware | Responsibility |
| :--- | :--- |
| `requestLogger` | Captures start time and logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` on `res.on('finish')` using `req.originalUrl` |
| `authGuard` | Extracts `Authorization: Bearer <token>`, verifies JWT via `JWT_SECRET`, rejects missing/malformed/invalid/expired tokens (`401`), and sets `req.user = { id, role }` |
| `authorize(...roles)` | Checks `req.user.role` against allowed roles and returns `403` when unauthorized |
| `validateParcel` | Validates `originHubId`, non-empty `destinationCity`, finite number `weightKg` (rejects strings), and `serviceType` (`standard` or `express`) before DB queries |
| `notFound` | Returns `404` JSON `{ success: false, message }` for unmatched routes |
| `errorHandler` | Central error mapper returning `{ success: false, message }` without stack traces (`ValidationError` -> `400`, `11000` -> `409`, `CastError` -> `400`, malformed JSON -> `400`, unhandled -> `500`) |

### JWT Authentication Flow

`POST /api/v1/auth/login` → server verifies credentials and returns signed JWT `token` (`{ id, role }`, `1h`) → client sends `Authorization: Bearer <token>` header → `authGuard` verifies token & attaches `req.user` → `authorize(...roles)` enforces role permissions.

### HTTP Status Code Table

| Status | Meaning | Usage |
| :--- | :--- | :--- |
| `200` | OK | Successful login, hub listing/toggle, parcel fetch, cancel, or status advance |
| `201` | Created | Customer registration or parcel booking created |
| `400` | Bad Request | Validation failure, malformed JSON, invalid `ObjectId` (`CastError`), non-operational hub, or invalid status/cancel transition |
| `401` | Unauthorized | Invalid login credentials, missing/malformed `Authorization` header, invalid or expired JWT |
| `403` | Forbidden | Role mismatch (`authorize`) or cancelling another customer's parcel |
| `404` | Not Found | Unknown route, missing hub, or missing parcel |
| `409` | Conflict | Duplicate email or unique key violation (`code 11000`) |
| `500` | Internal Server Error | Unhandled server errors (logged server-side only) |

### Richardson Maturity Model

**Level 2**
1. The API exposes distinct resource-oriented URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels`) rather than tunneling actions through a single RPC endpoint.
2. It uses standard HTTP verbs (`GET`, `POST`, `PATCH`) and semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (so it is not Level 3).

### Run Commands

#### Backend (`server/`)
```bash
cd server
# Copy .env.example only if server/.env does not already exist.
# Set MONGO_URI, JWT_SECRET, PORT=5001, and CLIENT_URL=http://localhost:5173.
npm install
node seed/createAgent.js
PORT=5001 npm run dev   # Terminal 1; or PORT=5001 npm start
```

The idempotent seed script adds three sample hubs if absent (including a non-operational hub). Seeded agent credentials for local testing: `agent@swiftparcel.com` / `Agent@123`.
Port 5001 avoids the macOS process occupying port 5000; the server also prints a clear startup message if a port is already in use.

Run API tests in a second terminal while the server is running:

```bash
cd server
PORT=5001 npm test
```

#### Frontend (root)
```bash
npm install
# Copy .env.example only if the root .env does not already exist.
# Set VITE_API_URL=http://localhost:5001/api/v1 to match the backend port.
VITE_API_URL=http://localhost:5001/api/v1 npm run dev
```

Run the backend and frontend in separate terminals. Run `npm run build` from the repository root in another terminal, or stop the frontend dev server with `Ctrl+C` first; do not queue `npm run build` after the long-running `npm run dev` command in the same shell.

### Task 2 – Frontend API integration and lazy agent route

The frontend reads the API base URL from `VITE_API_URL`; the repository root is the Vite frontend directory, so configure it in the root `.env` (see [`.env.example`](./.env.example)). Login and customer registration use the auth endpoints, hubs are loaded for parcel booking, and parcel listing/cancellation use the authenticated API routes.

To reproduce the before-lazy baseline, run `npm run build` at the repository root while `App.jsx` imports `AgentPanel` normally. With the Task 2 API features in place, that run measured a 299.19 kB entry bundle (92.88 kB gzip); with lazy loading, the build emits a separate `AgentPanel` chunk.

| Build | Main JavaScript bundle | AgentPanel JavaScript chunk |
| :--- | ---: | ---: |
| Before lazy loading | 299.19 kB (92.88 kB gzip) | Not split |
| After lazy loading | To be filled from your build | To be filled from your build |

#### Screenshots to capture

1. **Build output:** run `npm run build` after lazy loading and capture the terminal output showing the main JS bundle and a separate AgentPanel chunk.
2. **Before route navigation:** sign in as a customer, open DevTools **Network → Slow 3G**, clear the request list on `/my-parcels`, and capture that no AgentPanel chunk has loaded.
3. **After route navigation:** sign in as an agent and open `/agent`; capture the Network request for the AgentPanel chunk and its timing, showing it was requested only after the route opened.

