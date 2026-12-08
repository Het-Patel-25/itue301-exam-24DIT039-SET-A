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
cp .env.example .env   # set MONGO_URI and JWT_SECRET
npm install
node seed/createAgent.js
npm run dev            # or: npm start
npm test               # runs tests/api.test.js against the running server
```

#### Frontend (root)
```bash
npm install
npm run dev
```

