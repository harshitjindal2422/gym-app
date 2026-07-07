# Feature Modules

Each feature (member, staff, membership-plan, payment, attendance, etc.)
gets its own folder here, following this internal structure:

```
modules/
  member/
    member.routes.js       -> Express router, wired into API versioning automatically
    member.controller.js   -> Thin layer: parses req, calls service, sends ApiResponse
    member.service.js      -> Business logic, orchestration, transaction boundaries
    member.repository.js   -> ONLY place that talks to Prisma for this module
    member.validation.js   -> express-validator chains for this module's routes
```

This is intentionally empty in the foundation phase — no models/business
modules have been created yet. The route loader at
`src/api/v1/routes/index.js` will automatically pick up any module folder
added here later; no other file needs to change.
