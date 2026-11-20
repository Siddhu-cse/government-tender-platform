# Government Tender Platform

Starter project with a React/Vite client and an Express API.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run the client

Open PowerShell in the project folder, then run:

```powershell
cd .\client
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).
The Vite development server proxies `/api` requests to the local API, keeping
authentication cookies on the same origin. Start the API as described below
before using login, registration, or other API-backed features.

## Run the API

Before starting the API, create `server/.env` from the example:

```powershell
cd .\server
Copy-Item .env.example .env
```

In `server/.env`, set `MONGODB_URI` to the connection string from Atlas (Database
→ Connect → Drivers) or to `mongodb://127.0.0.1:27017` for a local MongoDB
server. Replace the Atlas URI placeholders with the database user's credentials
and your cluster hostname, and use `/government_tender` as the database path.
URL-encode special characters in the password. Set `CLIENT_URL` to the client
origin if it is not `http://localhost:5174`. Keep `.env` private; it is ignored
by Git. Use a database user with only the permissions the application needs,
not Atlas Admin.

The server uses the official MongoDB Node.js driver already included in its
dependencies, so a separate Mongoose connection module is not needed. The
`JWT_SECRET` must be a private random value with at least 32 characters. Generate
one in PowerShell with
`[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`
and set it in `server/.env`. Login issues a one-day JWT in an HTTP-only cookie.

Then start the API from `server`:

```powershell
npm install
npm start
```

The health endpoint is available at `http://localhost:5000/api/health`.
Registration, login, and business profiles are stored in the configured
database. User passwords are stored as bcrypt hashes.
The user document shape is defined in `server/models/User.js`; public
registration assigns the `msme` role, while admin roles are reserved for a
controlled process.
The business profile document shape is defined in
`server/models/BusinessProfile.js`. It stores the owning user ID, normalizes
contact fields, stores products/services as an array, and maintains timestamps.
MongoDB enforces one profile per associated user through a unique sparse index.
The tender document shape and validation helpers are defined in
`server/models/Tender.js`; MongoDB indexes support filtering tenders by status,
closing date, and category. Tender documents default to `sourceType: "demo"`.
Existing sample tender listings are demonstration data, not verified live
opportunities. Confirm notices and deadlines with the issuing authority.
Tender CRUD handlers are in `server/controllers/tenderController.js`. They use
the MongoDB collection and validate documents through the Tender model. The
public `GET /api/tenders` and `GET /api/tenders/:id` endpoints and admin-only
`POST /api/tenders`, `PUT /api/tenders/:id`, and `DELETE /api/tenders/:id`
endpoints are mounted in `server/routes/tenderRoutes.js`. Search, category,
and state query filters are available on the public list endpoint. Existing
server-side sample records are not automatically imported into MongoDB, so the
API stays empty until tenders are created; client-side sample listings remain
demonstration data.

To insert or refresh the three named demo records without deleting other
tenders, configure `MONGODB_URI` in `server/.env` and run from `server`:

```powershell
npm run seed:tenders
```

The demo records are fictional; the portal URL is a general reference and not
the source page for any of the sample notices.
The authenticated `GET`, `POST`, and `PUT /api/business-profile` endpoints,
and `POST /api/business`, `GET /api/business/me`, and `PUT /api/business/me`,
create, retrieve, and update only the signed-in user's profile. Updates may
include one or more editable fields; ownership and profile IDs cannot be changed
through the request body. The former unauthenticated endpoint that listed all
profiles has been removed.
Authentication endpoints are mounted from `server/routes/authRoutes.js`;
registration, login, and logout handlers are in
`server/controllers/authController.js`. `POST /api/auth/logout` clears the
authentication cookie.
The protected `GET /api/auth/me` endpoint reads the login cookie and returns
the current account's public details. Authentication middleware is in
`server/middleware/authMiddleware.js`; it also exports an admin-only guard for
use on admin routes. The frontend `AuthProvider` in
`client/src/context/AuthContext.jsx` checks the session on app load and after
login, and exposes the current user, loading/error state, and logout action.

If PowerShell is currently at the parent `reactjs project` folder, first run
`cd .\government-tender-platform`. Then use the commands above.