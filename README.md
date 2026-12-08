# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack clinic appointment booking system developed for an Academic Web Development Framework (AWDF) practical examination. Patients can sign in, view available doctors, book an in-person or video appointment, review their appointments, filter them, and cancel a booking while it is still booked. The backend provides authenticated REST endpoints, enforces booking rules, caches the doctor list, and starts a non-blocking reminder simulation when an appointment is created.

> **Implementation scope:** This README describes the code currently in this repository. Patients can register and sign in from the React interface. Doctors can use the Doctor Panel to view appointments assigned to their linked profile and advance their status.

## Contents

- [Features and roles](#features-and-roles)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Installation and setup](#installation-and-setup)
- [Database design](#database-design)
- [Frontend](#frontend-tasks-1-and-2)
- [REST API](#rest-api-tasks-3-and-4)
- [Caching and events](#caching-and-event-driven-processing-task-5)
- [Performance testing](#performance-testing-task-5b)
- [Scaling analysis](#scaling-analysis-task-5d)
- [Postman test guide](#postman-test-guide)
- [Richardson maturity model](#richardson-maturity-model)
- [Evidence to capture](#evidence-to-capture)

## Features and roles

### Main objectives

- Provide a patient-facing appointment booking workflow.
- Prevent two active appointments from occupying the same doctor, date, and time slot.
- Apply authentication and role-based authorization to protected actions.
- Give patients a way to view, filter, and cancel their own bookings.
- Demonstrate server-side caching and event-driven background work.

### Implemented role capabilities

| Role | Implemented capabilities |
| --- | --- |
| Patient | Can register through `POST /api/v1/auth/register`, log in, list doctors, create an appointment, list own appointments, and cancel own appointments while their status is `booked`. |
| Doctor | Can log in, view appointments for the doctor profile linked to their user account, toggle availability through the API, and move an appointment forward one status at a time. |
| Admin | Exists as a valid `User.role` value, but no admin-only endpoints or frontend features are implemented. |

### Implemented application features

- JWT login and protected React routes.
- Doctor directory with availability filtering in the booking UI.
- Eight fixed morning appointment slots from `09:00` to `12:30`.
- In-person and video visit types; video visits are charged at 80% of the doctor consultation fee.
- Server-generated appointment number and server-calculated fee.
- Appointment cards, cancellation, and client-side status/visit-type filters.
- Doctor-list cache with a 60-second TTL and `X-Cache` response header.
- In-process `EventEmitter` reminder simulation after booking.

## Technology stack

| Area | Technologies actually used |
| --- | --- |
| Frontend | React 19, Vite, React Router DOM, React Context API, Fetch API, CSS |
| Backend | Node.js, Express 5, MongoDB, Mongoose |
| Security | JSON Web Token (`jsonwebtoken`), `bcryptjs` |
| Supporting backend packages | `cors`, `dotenv`, `node-cache`, Node.js `EventEmitter` |
| Development tooling | Nodemon, ESLint, Vite React plugin |

## Project structure

```text
AWDF_EXAM/
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── seedDoctors.js
│   ├── config/
│   │   └── db.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorMiddleware.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   └── utils/
│       └── doctorCache.js
└── frontend/
    ├── .env.example
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── README.md
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        ├── assets/
        │   ├── hero.png
        │   ├── react.svg
        │   └── vite.svg
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── authStore.js
        │   └── useAuth.js
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── services/
            └── api.js
```

### Important files

| Path | Purpose |
| --- | --- |
| `backend/server.js` | Creates the Express application, installs global middleware, mounts versioned routes, registers 404/error handlers, and connects to MongoDB before listening. |
| `backend/seedDoctors.js` | Upserts three sample doctor records by name. Run it with `npm run seed`. |
| `backend/models/` | Mongoose schema definitions for users, doctors, and appointments. |
| `backend/routes/` | Auth, doctor, and appointment REST endpoint handlers. |
| `backend/middleware/` | Token/role checks, booking validation, request timing logs, and centralized errors. |
| `backend/events/` and `backend/listeners/` | Shared appointment event emitter and its reminder listener. |
| `backend/utils/doctorCache.js` | Shared `node-cache` instance for the doctor directory. |
| `frontend/src/components/` | Reusable navigation, protected-route, and appointment-card UI. |
| `frontend/src/pages/` | Route-level login, booking, appointments, and doctor-panel views. |
| `frontend/src/context/` | Separates the authentication provider, React context store, and `useAuth` hook. It stores the logged-in user, JWT, and role in React state and `localStorage`. |
| `frontend/src/services/api.js` | Wraps `fetch`, reads `VITE_API_URL`, attaches a bearer token, and turns non-2xx API responses into errors. |

## Installation and setup

### Prerequisites

- Node.js and npm
- A running MongoDB instance (local or hosted)
- Git, if cloning from a remote repository

### 1. Clone and open the project

```bash
git clone <repository-url>
cd AWDF_EXAM
```

### 2. Install dependencies

Open **two terminals**. The backend and frontend are separate Node projects and must run separately.

**Terminal 1 — backend**

```bash
cd backend
npm install
```

**Terminal 2 — frontend**

```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create `backend/.env` from `backend/.env.example`. Do not commit the real file.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
SEED_DOCTOR_PASSWORD=choose_a_development_only_password
```

Create `frontend/.env` from `frontend/.env.example`.

```env
VITE_API_URL=http://localhost:5000/api/v1
```

These are safe templates only. Replace `MONGO_URI` and `JWT_SECRET` with your own values; never publish credentials or secrets.

### 4. Seed doctors

With MongoDB running, use the backend terminal:

```bash
cd backend
npm run seed
```

This upserts the three doctors declared in `seedDoctors.js`, creates linked doctor user accounts, and requires `SEED_DOCTOR_PASSWORD` to be set in `backend/.env`. Re-running the seed preserves an existing doctor account and profile link.

### 5. Start the applications

**Terminal 1 — backend**

```bash
cd backend
npm run dev
```

Use `npm start` to run without Nodemon. The API health check is available at `GET http://localhost:5000/`.

**Terminal 2 — frontend**

```bash
cd frontend
npm run dev
```

Vite prints the local frontend URL when it starts. The available frontend scripts are `npm run dev`, `npm run build`, `npm run preview`, and `npm run lint`.

## Database design

Mongoose creates `createdAt` and `updatedAt` timestamp fields for all three schemas.

### User

| Field | Rules |
| --- | --- |
| `name` | Required string; trimmed. |
| `email` | Required, unique, lowercase/trimmed string matching an email regular expression. |
| `password` | Required string; excluded from normal query results with `select: false`. The registration route hashes it with bcrypt using 10 salt rounds before storage. |
| `phone` | Required string containing exactly 10 digits. |
| `role` | Enum: `patient`, `doctor`, or `admin`; defaults to `patient`. |

Registration always creates a `patient`, regardless of any role sent by the client. The unique email setting is also backed by duplicate-key handling in the API.

### Doctor

| Field | Rules |
| --- | --- |
| `name` | Required trimmed string. |
| `specialization` | Required string. |
| `consultationFee` | Required number from 100 to 5000. |
| `isAvailable` | Boolean; defaults to `true`. |
| `userId` | Optional `ObjectId` reference to `User`; used to identify the doctor profile permitted to use doctor-only endpoints. |

### Appointment

| Field | Rules |
| --- | --- |
| `appointmentNo` | Required unique string; generated on the server as an `MS`-prefixed value. |
| `patientId` | Required `ObjectId` reference to `User`. |
| `doctorId` | Required `ObjectId` reference to `Doctor`. |
| `date` | Required `Date`; booking input is converted to midnight UTC. |
| `timeSlot` | Required enum: `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, or `12:30`. |
| `visitType` | Enum: `in-person` or `video`; defaults to `in-person`. |
| `fee` | Required non-negative number; calculated server-side. |
| `status` | Enum: `booked`, `checked-in`, `in-consultation`, `completed`, or `cancelled`; defaults to `booked`. |

#### Indexes

- A **partial unique compound index** on `{ doctorId, date, timeSlot }` applies only when `status` is not `cancelled`. It prevents two active bookings for the same slot while permitting a cancelled slot to be booked again.
- An index on `{ patientId, date: -1 }` supports retrieving a patient’s appointments in newest-date-first order.
- `appointmentNo` and `User.email` are unique schema fields and therefore have unique indexes created by Mongoose/MongoDB.

## Frontend (Tasks 1 and 2)

`main.jsx` renders the application inside `BrowserRouter` and `AuthProvider`. `App.jsx` maps the following routes:

| Route | Component | Access |
| --- | --- | --- |
| `/` | `LoginPage` | Public |
| `/book` | `BookAppointmentPage` | Logged-in patient. |
| `/my-appointments` | `MyAppointmentsPage` | Logged-in patient. |
| `/doctor` | lazily imported `DoctorPanel` | Logged-in doctor; loads their assigned appointments, status controls, and availability toggle. |

`ProtectedRoute` redirects unauthenticated users to `/` and sends an authenticated user to the relevant role landing page when a route is not permitted. `DoctorPanel` is loaded with `React.lazy()` and a `Suspense` fallback (`Loading doctor tools…`), so it is split from the initial client bundle.

### Authentication and navigation

- Login submits email and password to `/auth/login`.
- `AuthContext` persists `user`, `token`, and `role` to `localStorage`; logout removes them.
- `apiRequest` attaches `Authorization: Bearer <token>` when a token exists.
- The navigation shows patient links only to patients and the Doctor Panel only to doctors. The API remains the final authority for permissions.

### Booking and appointments UI

- The booking page fetches doctors on first render, filters out unavailable doctors, and displays a calculated payable fee.
- It has browser-side required fields and a minimum date equal to today; the backend performs the authoritative validation.
- The page sends no client fee; the backend calculates the stored fee.
- My Appointments loads API results, renders `AppointmentCard` components, and filters already-fetched data by status and visit type without another API call.
- Cards display doctor, date, slot, visit type, fee, status, and a cancel button only when the status is `booked`.
- Login/registration, doctor fetching, appointment fetching, booking, cancellation, and doctor status updates include loading or error feedback.
- The Doctor Panel retrieves appointments for the logged-in doctor profile, provides only the next valid status action for each appointment, and can toggle availability for new bookings.

## REST API (Tasks 3 and 4)

Base URL: `http://localhost:5000/api/v1` when using the supplied environment template.

| Method | Endpoint | Authentication | Required role | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/` | No | — | API health check; this route is outside the `/api/v1` base. |
| `POST` | `/api/v1/auth/register` | No | — | Register a new patient. |
| `POST` | `/api/v1/auth/login` | No | — | Authenticate and return a one-hour JWT plus safe user data. |
| `GET` | `/api/v1/doctors` | No | — | Return all doctors and `X-Cache: HIT` or `MISS`. |
| `PATCH` | `/api/v1/doctors/:id` | Bearer JWT | Doctor | Toggle availability of the doctor profile linked to the logged-in doctor. |
| `POST` | `/api/v1/appointments` | Bearer JWT | Patient | Validate and create an appointment. |
| `GET` | `/api/v1/appointments/my` | Bearer JWT | Patient | Return the logged-in patient’s appointments, populated with doctor name and specialization. |
| `GET` | `/api/v1/appointments/doctor` | Bearer JWT | Doctor | Return the authenticated doctor profile plus its appointments, populated with patient contact details. |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Bearer JWT | Patient and appointment owner | Cancel an owned appointment only while it is `booked`. |
| `PATCH` | `/api/v1/appointments/:id/status` | Bearer JWT | Doctor | Advance an appointment owned by that doctor exactly one permitted status step. |

### Authentication, authorization, and responses

- On registration, `bcryptjs.hash(password, 10)` protects the password. Login explicitly selects the hidden hash, verifies it with `bcrypt.compare`, and signs a JWT with user ID and role that expires in one hour.
- `authGuard` requires `Authorization: Bearer <token>`, verifies it with `JWT_SECRET`, and places `id` and `role` on `req.user`.
- `authorize(...roles)` returns `403` if a verified user lacks the required role.
- `requestLogger` logs method, original URL, response status, and elapsed milliseconds after every response finishes.
- `notFound` returns `404` and `{ success: false, message: "API route not found." }` for unmatched routes.
- `errorHandler` standardizes Mongoose validation and invalid ID errors as `400`, duplicate keys as `409`, and unhandled errors as `500`. Typical direct route errors also use `{ success: false, message: "…" }`; successful responses use `success: true` with the relevant resource.

Common status codes are `200` for successful reads/updates/login, `201` for registration and booking, `400` for invalid input or invalid state, `401` for missing/invalid tokens or invalid credentials, `403` for forbidden actions, `404` for missing resources/routes, `409` for duplicate emails or occupied booking slots, and `500` for unexpected errors.

### Appointment rules

- `doctorId` must be a valid MongoDB ObjectId.
- `date` must be a real `YYYY-MM-DD` date and cannot be in the past.
- `timeSlot` must be one of the eight listed schema/validation slots.
- `visitType` may be omitted (defaults to `in-person`) or be `in-person`/`video`.
- The doctor must exist and be available.
- The server ignores any fee supplied by the client. In-person fee is the doctor’s `consultationFee`; video fee is `Math.round(consultationFee * 0.8)`.
- An active booking with the same doctor/date/slot returns `409`. The partial unique database index also enforces this rule if requests race.
- Only the appointment owner may cancel, and only with status `booked`. Once cancelled, that slot can be booked again.
- A doctor whose `Doctor.userId` matches the authenticated user may update only that doctor’s appointments. Status must move exactly in this order: `booked` → `checked-in` → `in-consultation` → `completed`. Cancelled appointments cannot follow this flow.

## Caching and event-driven processing (Task 5)

### Doctor-list cache

`backend/utils/doctorCache.js` creates one `node-cache` instance with `stdTTL: 60`, so the doctor directory entry expires after 60 seconds. The route uses the key `doctors:all`:

1. `GET /api/v1/doctors` returns cached data with `X-Cache: HIT` when the key exists.
2. Otherwise, it reads doctors from MongoDB, saves them under `doctors:all`, and returns `X-Cache: MISS`.
3. When a doctor toggles availability through `PATCH /api/v1/doctors/:id`, the route deletes `doctors:all`, ensuring the next list read is fresh.

Example response header:

```http
X-Cache: HIT
```

Serving a frequent, read-heavy doctor-list request from memory avoids a MongoDB query while the cache entry is valid. Actual response-time improvement should be measured in the target environment rather than assumed.

### Event-driven reminder simulation

- `AppointmentEvents` is a custom class extending Node.js `EventEmitter` in `backend/events/appointmentEvents.js`.
- `server.js` imports the reminder listener at startup, which subscribes it to the shared event instance.
- After a successful booking, the route emits `appointment-booked` with appointment number, a `doctorName` property, ISO date text, and time slot.
- The listener logs timestamped `[REMINDER] start` and `[REMINDER] done` messages and awaits a simulated two-second SMS action. Its `try/catch` logs timestamped reminder errors.
- `EventEmitter.emit()` invokes the listener before the booking handler sends its response; the listener performs only synchronous logs before reaching its first `await`. The two-second delay continues asynchronously, so the API response does **not** wait for the simulated SMS to complete.

Representative **example only** (not captured output):

```text
[REMINDER] start 2026-01-01T09:00:00.000Z
Appointment: MS... | Doctor: ... | Date: 2026-01-02 | Time: 09:00
[POST] [/api/v1/appointments] [201] [.. ms]
[REMINDER] done 2026-01-01T09:00:02.000Z
```

## Performance testing (Task 5b)

No measured response times were found in the project files, so the values below are deliberately pending rather than fabricated.

| Request | Cache Status | Response Time (ms) |
| --- | --- | --- |
| `GET /api/v1/doctors` — run 1 | MISS | PENDING |
| `GET /api/v1/doctors` — run 2 after expiry/invalidation | MISS | PENDING |
| `GET /api/v1/doctors` — run 3 after expiry/invalidation | MISS | PENDING |
| `GET /api/v1/doctors` — immediate repeat 1 | HIT | PENDING |
| `GET /api/v1/doctors` — immediate repeat 2 | HIT | PENDING |
| `GET /api/v1/doctors` — immediate repeat 3 | HIT | PENDING |

When all six values are recorded, calculate each group’s average as the sum of its three response times divided by three. Compare the averages: a lower HIT average would show the expected benefit of avoiding the database read. Do not draw a performance conclusion until measurements are supplied.

### Measuring in Postman

1. Send `GET {{baseUrl}}/doctors` and record Postman’s response time plus the `X-Cache` header.
2. Immediately repeat it twice to collect HIT rows.
3. Wait more than 60 seconds, restart the backend, or successfully call the availability update endpoint to invalidate/expire the entry. Send the request again to obtain a MISS, then repeat as needed.
4. Enter the observed milliseconds and calculate the two averages outside or inside a Postman collection/report as appropriate.

## Scaling analysis (Task 5d)

With three backend instances behind a load balancer, each process has its own `node-cache` memory, so cache data and invalidation are not shared; a shared cache such as Redis would be needed. Each instance also has its own in-process `EventEmitter`, so durable cross-instance event delivery would require a broker such as RabbitMQ or Redis Pub/Sub. Concurrent booking requests still require database-level atomic enforcement, which the partial unique index helps provide. Shared MongoDB, shared cache, and shared messaging allow the API instances themselves to remain stateless.

## Postman test guide

These are test instructions, not claims that the tests have been executed in this repository. Use `{{baseUrl}} = http://localhost:5000/api/v1`, `{{token}}`, `{{doctorId}}`, and `{{appointmentId}}` as collection variables.

| Scenario | Request and expected behavior |
| --- | --- |
| Patient registration | `POST {{baseUrl}}/auth/register` with `name`, `email`, `password` (6+ characters), and a 10-digit `phone`. Expect `201`; repeat the email to expect `409`. |
| Patient login | `POST {{baseUrl}}/auth/login` with email/password. Expect `200`, then save `token` from the response. |
| Fetch doctors | `GET {{baseUrl}}/doctors`. Expect `200`, a `doctors` array, and `X-Cache`. |
| Book appointment | Add bearer `{{token}}`; `POST {{baseUrl}}/appointments` with valid `doctorId`, future `date`, a valid `timeSlot`, and optional `visitType`. Expect `201`. Save `_id` as `appointmentId`. |
| Fetch patient appointments | Add bearer token; `GET {{baseUrl}}/appointments/my`. Expect `200` and populated doctor summary fields. |
| Duplicate booking | Repeat the same active doctor/date/slot booking with a patient token. Expect `409`. |
| Cancellation | Add the owning user’s bearer token; `PATCH {{baseUrl}}/appointments/{{appointmentId}}/cancel`. Expect `200` only while status is `booked`. |
| Rebook a cancelled slot | Create a new booking with the cancelled appointment’s doctor/date/slot. The partial unique index permits it; expect `201` if all other rules pass. |
| Invalid validation | Try invalid ObjectId, a past date, invalid calendar date, invalid slot, or invalid visit type on booking. Expect `400`. |
| Unauthorized access | Omit the bearer token on `/appointments/my` or appointment creation. Expect `401`. Use a valid non-patient token on patient-only endpoints to expect `403`. |
| Doctor-only endpoints | A doctor user must have a `Doctor` document whose `userId` equals that user’s ID. Test `GET /appointments/doctor`, availability toggle, and a valid one-step status update. Wrong ownership/role should return `403`; skipped status steps return `400`. |
| Cache MISS/HIT | Inspect `X-Cache` on consecutive doctor-list requests; wait for expiration or invalidate with a successful availability update before the next MISS. |
| Cache invalidation | After a successful doctor availability toggle, call `GET /doctors`; the next response should be `X-Cache: MISS`. |
| Asynchronous reminder | Time `POST /appointments` and observe the server terminal. Capture that its `201` request log occurs before `[REMINDER] done`, roughly two seconds after `[REMINDER] start`. Also record the current undefined doctor-name caveat described above. |

## Richardson maturity model

The implemented API is best described as **Richardson Maturity Model Level 2**. It exposes resource-oriented paths (`/doctors`, `/appointments`, `/auth`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`), and returns meaningful HTTP status codes. It does not include hypermedia controls (HATEOAS) in responses, so it is not Level 3.

## Evidence to capture

For a practical submission, capture your own evidence; this repository does not include screenshots, measured timings, or captured logs.

- Frontend login screen and a successful booking form submission.
- My Appointments page showing cards, filters, and cancellation.
- Doctor Panel page showing an assigned appointment and a one-step status update.
- Postman registration/login, doctor listing, booking, duplicate booking, cancellation, validation, unauthorized, and doctor-only results.
- MongoDB `users`, `doctors`, and `appointments` collections, including a cancelled/rebooked-slot example if created for testing.
- Doctor-list responses showing both `X-Cache: MISS` and `X-Cache: HIT` headers.
- Completed Postman response-time measurements for all six rows in the performance table.
- Server terminal logs showing the booking response log before `[REMINDER] done`.
- `npm run build` output and the generated lazy-loaded DoctorPanel chunk, if required as lazy-loading evidence.

## Conclusion

MediSlot demonstrates the core parts of a full-stack appointment system: React client routing and state, Express REST API design, JWT authentication and authorization, MongoDB/Mongoose data management, validation, cancellation and status rules, in-memory caching, and asynchronous event-driven reminder processing. The project also documents how to collect performance evidence and the shared infrastructure needed when scaling beyond a single backend process.
