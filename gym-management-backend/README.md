# Gym Management System — Backend (Foundation Phase)

Production-grade, multi-tenant SaaS backend foundation. Auth and data
models are **intentionally not included yet** — this phase only wires up
the architecture everything else will be built on.

## Setup

```bash
npm install
cp .env.example .env   # then fill in real values
npx prisma generate
npx prisma migrate dev --name init   # no-op until models are added
npm run dev
```

## Folder Structure

```
gym-management-backend/
├── prisma/
│   └── schema.prisma          # Datasource + generator only (no models yet)
├── src/
│   ├── api/
│   │   └── v1/
│   │       ├── routes/index.js    # Auto-mounting route loader (API versioning)
│   │       └── modules/           # Feature modules go here (empty for now)
│   ├── config/
│   │   ├── env.js             # Centralized, validated env config
│   │   ├── database.js        # Prisma client singleton + connect/disconnect
│   │   └── logger.js          # Winston logger (console + daily rotating files)
│   ├── middlewares/
│   │   ├── errorHandler.middleware.js   # Global error handler
│   │   ├── notFound.middleware.js       # 404 handler
│   │   ├── requestLogger.middleware.js  # morgan -> winston HTTP logs
│   │   └── tenant.middleware.js         # Multi-tenant gymId resolution
│   ├── utils/
│   │   ├── ApiError.js            # Operational error class
│   │   ├── ApiResponse.js         # Centralized success response envelope
│   │   ├── asyncHandler.js        # try/catch-free async controllers
│   │   ├── pagination.util.js     # Reusable pagination helpers
│   │   └── queryBuilder.util.js   # Reusable search/filter/sort helpers
│   ├── constants/
│   │   ├── httpStatusCodes.js
│   │   ├── roles.js                # RBAC roles + role groups
│   │   └── messages.js
│   ├── validators/                 # Shared express-validator chains (future)
│   ├── app.js                      # Express app: middleware pipeline + routes
│   └── server.js                   # HTTP server, Socket.io, graceful shutdown
├── logs/                            # Winston output (gitignored)
├── .env.example
├── nodemon.json
├── .eslintrc.json
├── .prettierrc
└── package.json
```

### Why each folder exists

- **`prisma/`** — Prisma schema + generated client. Kept model-free for now
  so the migration history starts clean when real tables are added.
- **`src/api/v1/`** — All versioned HTTP surface lives here. Adding `v2/`
  later is just a sibling folder + one line in `app.js`; v1 consumers are
  never broken.
- **`src/api/v1/modules/`** — Each business feature (member, payment,
  attendance...) becomes an isolated module: routes → controller → service
  → repository → validation. This is the Repository Pattern + Service
  Layer in practice, and it's what keeps this from becoming a CRUD dump.
- **`src/config/`** — Anything that talks to infrastructure (DB, env,
  logging, and later Cloudinary/Firebase/Razorpay) is initialized once,
  here, and imported everywhere else. Nobody else calls `new PrismaClient()`.
- **`src/middlewares/`** — Cross-cutting concerns that wrap every request:
  logging, tenant scoping, error normalization. RBAC/auth middleware will
  join this folder in the next phase.
- **`src/utils/`** — Pure, stateless helper functions/classes reused across
  every module (error shape, response shape, pagination, query building).
- **`src/constants/`** — Magic strings/numbers banned; everything named
  here instead. Also the seam for future i18n.
- **`src/validators/`** — Home for express-validator chains shared across
  modules (e.g. common `gymId` param validators), once modules exist.

## Multi-Tenancy Model

Row-level multi-tenancy via a `gymId` column on every tenant-owned table.
`tenant.middleware.js` resolves `req.tenant.gymId` (currently from a header/
param for early testing; will read from the authenticated JWT once auth
ships) and every repository query is expected to scope with
`where: { gymId: req.tenant.gymId, ...otherFilters }`.

## API Versioning

All routes are namespaced under `/api/v1/...` via `config.apiVersion` in
`app.js`. The route loader in `src/api/v1/routes/index.js` auto-discovers
and mounts any `*.routes.js` file dropped into `src/api/v1/modules/<name>/`
— no manual wiring required per module.

## Response Contract

Every response — success or error — follows the same envelope so the
Flutter client needs exactly one generic parser:

```json
// Success
{ "success": true, "statusCode": 200, "message": "...", "data": {}, "meta": {} }

// Error
{ "success": false, "statusCode": 400, "message": "...", "errors": [] }
```

## Not Included Yet (next phases)

- Authentication (JWT access/refresh, RBAC guards, password hashing)
- Prisma models (Gym, User, Member, Membership, Payment, Attendance, ...)
- Cloudinary/Razorpay/Firebase integration logic (env vars are wired, SDK
  calls are not)
- Feature modules under `src/api/v1/modules/`
