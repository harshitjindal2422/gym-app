# Workout Management Module

Production-ready module covering all seven requested features, built to match the
layered architecture your project already uses (routes → controllers → services →
repositories), the same RBAC (`roles.js`), and the same tenant model (gym-scoped data).

## What's included

| Feature            | Files |
|--------------------|-------|
| Workout Categories | `category.repository.js`, `category.service.js`, `category.controller.js` |
| Exercise Library    | `exercise.repository.js`, `exercise.service.js`, `exercise.controller.js` |
| Workout Plan        | `plan.repository.js`, `plan.service.js`, `plan.controller.js` |
| Assign Workout      | `assignment.repository.js`, `assignment.service.js`, `assignment.controller.js` |
| Trainer Notes       | `note.repository.js`, `note.service.js`, `note.controller.js` |
| Workout Videos      | `video.repository.js`, `video.service.js`, `video.controller.js` |
| Workout History     | `history.repository.js`, `history.service.js`, `history.controller.js` |
| Wiring              | `workout.routes.js`, `workout.validators.js` |
| Schema              | `prisma/workout.schema.prisma` |
| Constants           | `src/constants/workout.constants.js` |

## Design notes

- **Global vs. gym-specific data.** `WorkoutCategory` and `Exercise` support `gymId: null`
  for a shared system-wide library (e.g. "Push-Up", "Squat") that every gym can use, plus
  gym-specific ones that only that gym's staff can edit/delete. Adjust if you'd rather make
  everything gym-scoped only — just drop the `OR: [{ gymId }, { gymId: null }]` clauses.
- **Plan → Assignment → History chain.** A `WorkoutPlan` is a reusable template (or
  gym program). `AssignedWorkout` links a plan to a member. `WorkoutHistory` is the
  member's session-by-session log against that assignment, and automatically recomputes
  `progressPercent` / auto-completes the assignment once the expected number of sessions
  (`daysPerWeek * durationWeeks`) is logged.
- **Trainer Notes** support an `isPrivate` flag — private notes are hidden from the member
  and visible only to staff (anyone with role != `MEMBER`).
- **Workout Videos** support two paths: `source: UPLOAD` (multipart file → Cloudinary) or
  `source: YOUTUBE | VIMEO | EXTERNAL` (just a URL, no upload). A video attaches to either
  an `Exercise` or a `WorkoutPlan`.
- **Fail-closed authorization.** All gym-scoped reads/writes filter by `req.user.gymId`, so
  cross-tenant access returns 404, not 403 (avoids leaking existence of other tenants' data).

## Assumptions about your existing project (adjust import paths as needed)

This module assumes the following already exist, matching the conventions visible in your
`roles.js` and the modules you described (gym/membership/attendance):

- `src/config/prisma.js` — exports a singleton `PrismaClient` instance.
- `src/utils/ApiError.js` — `class ApiError extends Error { constructor(statusCode, message) }`.
- `src/utils/asyncHandler.js` — wraps async route handlers and forwards errors to `next()`.
- `src/middlewares/auth.middleware.js` — exports `authenticate`, which sets
  `req.user = { id, gymId, role, ... }`.
- `src/middlewares/rbac.middleware.js` — exports `authorize(...roles)`.
- `src/middlewares/validate.middleware.js` — exports `validate(joiSchema)`, validating
  `req.body` (throw `ApiError(400, ...)` on failure).
- `src/middlewares/upload.middleware.js` — exports a configured `multer` instance as `upload`
  (disk storage, since `video.service.js` reads `file.path`).
- `src/utils/cloudinary.js` — exports:
  - `uploadVideo(filePath) -> { url, publicId, duration?, thumbnailUrl? }`
  - `deleteVideo(publicId) -> Promise<void>`
- `src/constants/roles.js` — your existing `ROLES` / `ROLE_GROUPS` (already built).

If any of these differ (e.g. you use `express-validator` instead of Joi, or a different
response-envelope shape), the changes are localized to `workout.validators.js` and the
`res.status(...).json(...)` calls in the controllers — the service/repository layers are
framework-agnostic.

## Integration steps

1. **Merge the schema.** Copy the enums/models from `prisma/workout.schema.prisma` into your
   main `schema.prisma`. Add reverse relations on your `Gym` model:
   ```prisma
   model Gym {
     // ...existing fields
     workoutCategories WorkoutCategory[]
     exercises         Exercise[]
     workoutPlans      WorkoutPlan[]
     assignedWorkouts  AssignedWorkout[]
   }
   ```
   Then run:
   ```bash
   npx prisma migrate dev --name add_workout_module
   npx prisma generate
   ```

2. **Copy files** into your project:
   ```
   src/constants/workout.constants.js
   src/modules/workout/*.js
   ```

3. **Install dependencies** (if not already present):
   ```bash
   npm install joi multer
   # cloudinary should already be installed per your image-upload setup
   ```

4. **Mount the router** in your main app/router file:
   ```js
   app.use('/api/v1/workouts', require('./modules/workout/workout.routes'));
   ```

5. **Seed a global exercise library (optional)** — since `gymId: null` categories/exercises
   are visible to every tenant, you may want a seed script that pre-populates common
   categories (Cardio, Strength, Flexibility, Core) and exercises (Squat, Push-Up, Plank, etc.)
   so new gyms aren't starting from an empty library.

## API surface

```
GET    /workouts/categories
POST   /workouts/categories                        (GYM_OWNER/GYM_MANAGER/TRAINER)
GET    /workouts/categories/:id
PATCH  /workouts/categories/:id                     (GYM_OWNER/GYM_MANAGER/TRAINER)
DELETE /workouts/categories/:id                     (GYM_OWNER/GYM_MANAGER/TRAINER)

GET    /workouts/exercises
POST   /workouts/exercises                          (GYM_OWNER/GYM_MANAGER/TRAINER)
GET    /workouts/exercises/:id
PATCH  /workouts/exercises/:id                      (GYM_OWNER/GYM_MANAGER/TRAINER)
DELETE /workouts/exercises/:id                      (GYM_OWNER/GYM_MANAGER/TRAINER)

GET    /workouts/plans
POST   /workouts/plans                              (GYM_OWNER/GYM_MANAGER/TRAINER)
GET    /workouts/plans/:id
PATCH  /workouts/plans/:id                          (GYM_OWNER/GYM_MANAGER/TRAINER)
PATCH  /workouts/plans/:id/status                   (GYM_OWNER/GYM_MANAGER/TRAINER)
DELETE /workouts/plans/:id                          (GYM_OWNER/GYM_MANAGER/TRAINER)

GET    /workouts/assignments
POST   /workouts/assignments                        (GYM_OWNER/GYM_MANAGER/TRAINER)
GET    /workouts/assignments/:id
PATCH  /workouts/assignments/:id/status
PATCH  /workouts/assignments/:id/reschedule         (GYM_OWNER/GYM_MANAGER/TRAINER)
PATCH  /workouts/assignments/:id/cancel             (GYM_OWNER/GYM_MANAGER/TRAINER)

GET    /workouts/assignments/:assignedWorkoutId/notes
POST   /workouts/assignments/:assignedWorkoutId/notes  (GYM_OWNER/GYM_MANAGER/TRAINER)
PATCH  /workouts/notes/:noteId                      (author only)
DELETE /workouts/notes/:noteId                      (author, or GYM_OWNER/GYM_MANAGER)

GET    /workouts/videos?exerciseId= | ?workoutPlanId=
POST   /workouts/videos                             (GYM_OWNER/GYM_MANAGER/TRAINER, multipart 'video' if source=UPLOAD)
DELETE /workouts/videos/:id                         (GYM_OWNER/GYM_MANAGER/TRAINER)

GET    /workouts/assignments/:assignedWorkoutId/history
POST   /workouts/assignments/:assignedWorkoutId/history   (member logs their own session)
GET    /workouts/members/:memberId/history          (staff)
GET    /workouts/history/me                         (member's own history + stats)
```

All list endpoints accept `page` and `limit` query params and return a `pagination` object.
