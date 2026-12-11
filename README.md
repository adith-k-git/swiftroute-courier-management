# SwiftRoute — MERN Courier Management System

A complete courier operations platform built with **MongoDB, Express, React and Node.js**. Customers book and track parcels in real time, admins assign agents and control the delivery pipeline, and delivery agents manage their routes and update shipment statuses — all from one live system.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Status workflow](#status-workflow)
- [Pricing](#pricing)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Demo credentials](#demo-credentials)
- [Seeded demo shipments](#seeded-demo-shipments)
- [Project structure](#project-structure)
- [API reference](#api-reference)
- [Real-time updates](#real-time-updates)
- [Data models](#data-models)
- [Available scripts](#available-scripts)
- [Production build](#production-build)
- [Deployment](#deployment)
- [Publish to GitHub](#publish-to-github)
- [Security notes](#security-notes)
- [Limitations](#limitations)
- [Author](#author)

---

## Overview

SwiftRoute is a full-stack courier management system designed as a real-world BCA project. It covers the entire delivery lifecycle:

1. A customer books a pickup and receives an automatically generated tracking ID.
2. The operations team reviews the booking and assigns a delivery agent.
3. The agent picks up the parcel and advances its status through the network.
4. The customer tracks every scan live and can rate the delivery once it arrives.

The app ships with seeded users and shipments, so it is demo-ready immediately after `npm install && npm run dev`. No local MongoDB installation is required — the API starts an automatically managed in-memory MongoDB when no connection string is configured.

---

## Features

### Customer website

- Modern landing page with services, pricing and a tracking widget
- Shipment booking form with sender, recipient and parcel details
- Automatic tracking ID generation (`SR-YYMMDD-XXXX`)
- Live price calculation for Standard, Express and Same Day delivery
- Public tracking by ID — no account required
- Visual journey progress and full scan history
- Assigned agent details with masked phone numbers for privacy
- Delivery feedback with a 5-star rating and comment

### Admin console

- Dashboard KPIs: total shipments, active deliveries, delivered today, average rating
- 7-day booking volume chart and pipeline status breakdown
- Search, filter and export all shipments to CSV
- Shipment control modal: view details, assign or reassign an agent, advance status
- Fleet management: create agents, deactivate/reactivate accounts, view per-agent performance
- Live updates over Socket.IO

### Delivery agent workspace

- Only the shipments assigned to the signed-in agent
- Route grouped by destination city with stop sequence
- Recipient contact, address and parcel details for every stop
- One-tap status updates with optional location and note
- Recent deliveries and personal performance stats

### Platform

- JWT authentication with `admin` and `agent` roles
- Zod request validation and consistent API error handling
- Rate limiting on login, booking and feedback endpoints
- Helmet security headers and configurable CORS
- Responsive custom UI — works on desktop, tablet and mobile
- Seed data for evaluation
- Production-ready static serving of the built React app

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router, Vite |
| Styling | Custom responsive CSS design system |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose 8 |
| Real-time | Socket.IO 4 |
| Auth | JWT + bcryptjs |
| Validation | Zod |
| Dev tooling | npm workspaces, concurrently, nodemon |

---

## How it works

```
┌────────────────────┐        HTTP /api        ┌──────────────────────┐
│  React + Vite SPA  │ ──────────────────────► │  Express REST API    │
│  (port 5173)       │ ◄────────────────────── │  (port 5000)         │
└─────────┬──────────┘        JSON + JWT       └──────────┬───────────┘
          │                                              │
          │ Socket.IO (shipment:update)                  │ Mongoose
          │                                              ▼
          │                                   ┌──────────────────────┐
          └──────────────────────────────────►│  MongoDB             │
                                              │  (memory or Atlas)   │
                                              └──────────────────────┘
```

1. **Booking** — `POST /api/shipments` validates the payload, calculates charges and ETA, generates a unique tracking ID, and stores the shipment with its first `statusHistory` entry.
2. **Assignment** — an admin selects an active agent in the shipment control modal (`PUT /api/shipments/:id/assign`).
3. **Status updates** — the admin or assigned agent advances the shipment one step at a time (`PUT /api/shipments/:id/status`). The API rejects skipped or invalid transitions and appends to the timeline.
4. **Live updates** — every booking and status change is broadcast through Socket.IO; tracking pages and dashboards refresh automatically.
5. **Feedback** — once delivered, the customer can submit a rating and comment exactly once.

The frontend talks to the API through Vite’s `/api` proxy in development. In production, Express serves the built React bundle from `client/dist`, so the whole app runs on one origin.

---

## Status workflow

```
Booked ──► Dispatched ──► Out for Delivery ──► Delivered
```

Rules enforced by the server:

- Only the next status in the sequence is allowed.
- An **active agent must be assigned** before a shipment can move to `Dispatched`.
- Every transition records time, location, note and who made the change.
- `Delivered` sets `deliveredAt` and unlocks feedback.
- Feedback is allowed only after delivery and only once per shipment.

---

## Pricing

Charges are calculated server-side:

```
charges = base + perKg × max(1, ceil(weight))
```

| Service | Base | Per kg | ETA |
| --- | --- | --- | --- |
| Standard | ₹49 | ₹15 | 5 days |
| Express | ₹99 | ₹25 | 2 days |
| Same Day | ₹199 | ₹40 | Today, 9 PM |

---

## Getting started

### Prerequisites

- Node.js **20 or newer**
- npm 9 or newer
- MongoDB is optional (see below)

### Installation

```bash
git clone https://github.com/adith-k-git/swiftroute-courier-management.git
cd swiftroute-courier-management
npm install
```

### Run in development

```bash
npm run dev
```

| Service | URL |
| --- | --- |
| React app | http://localhost:5173 |
| API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |

`npm run dev` starts both workspaces together with `concurrently`.

### Database options

**Option A — in-memory (default, zero setup)**

Leave `MONGODB_URI` empty. The server starts an automatically managed MongoDB, seeds demo data, and resets when the API restarts. Perfect for demos and evaluation.

**Option B — local MongoDB or Atlas**

Create `server/.env` (this file is intentionally excluded from Git):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/swiftroute
# or mongodb+srv://<user>:<password>@<cluster>/swiftroute
```

The app still seeds users and shipments automatically on first run.

---

## Environment variables

Copy `server/.env.example` to `server/.env` and adjust as needed.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | `development` / `production` / `test` |
| `MONGODB_URI` | *(empty)* | MongoDB connection string. Empty = managed in-memory database |
| `JWT_SECRET` | `swiftroute_dev_secret_change_me` | Secret used to sign JWTs — **change in production** |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

> **Note:** `.env` is listed in `.gitignore` and is not committed. Only `.env.example` is tracked so anyone can set up the project. The app runs with sensible defaults even without a `.env` file.

---

## Demo credentials

The seed script creates these accounts automatically.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@swiftroute.in` | `admin123` |
| Agent — Mumbai | `priya@swiftroute.in` | `agent123` |
| Agent — New Delhi | `arjun@swiftroute.in` | `agent123` |
| Agent — Bengaluru | `neha@swiftroute.in` | `agent123` |
| Agent — Chennai | `ravi@swiftroute.in` | `agent123` |

> These are demo-only credentials for local evaluation. Change them (or seed your own users) before any real deployment. The login screen no longer displays credentials publicly.

---

## Seeded demo shipments

Use these tracking IDs on the Track page or search for them in the admin console:

| Tracking ID | Status | Route | Service | Agent |
| --- | --- | --- | --- | --- |
| `SR-261211-8X4K` | Booked | Mumbai → Pune | Standard | Unassigned |
| `SR-261211-3H7D` | Booked | Bengaluru → Chennai | Express | Unassigned |
| `SR-261210-2M9Q` | Dispatched | Mumbai → Bengaluru | Express | Priya Sharma |
| `SR-261210-6P1S` | Dispatched | Chennai → Coimbatore | Standard | Ravi Iyer |
| `SR-261211-5B2R` | Out for Delivery | New Delhi → Noida | Same Day | Arjun Mehta |
| `SR-261210-9F4T` | Out for Delivery | Bengaluru → Mysuru | Standard | Neha Kapoor |
| `SR-261209-7T3N` | Delivered | Bengaluru → Hubballi | Standard | Neha Kapoor |
| `SR-261208-5R8W` | Delivered | Bengaluru → Mysuru | Express | Neha Kapoor |
| `SR-261207-9C2V` | Delivered | Mumbai → Thane | Express | Priya Sharma |
| `SR-261206-4L6B` | Delivered | New Delhi → Gurugram | Same Day | Arjun Mehta |
| `SR-261205-2Q8P` | Delivered | Chennai → Puducherry | Express | Ravi Iyer |

New bookings receive a freshly generated tracking ID.

### Suggested demo flow

1. Open **Track** and enter `SR-261211-5B2R` to see a live shipment.
2. Book a new parcel and copy the generated tracking ID.
3. Sign in as admin → open **Shipments** → assign an agent to the new booking.
4. Advance it to **Dispatched** → **Out for Delivery** → **Delivered**.
5. Sign in as that agent and update a stop from the route dashboard.
6. Submit customer feedback on a delivered parcel.
7. Keep the tracking page open in another tab to watch updates arrive live.

---

## Project structure

```
swiftroute-courier-management/
├── package.json                  # npm workspaces + root scripts
├── README.md
├── .gitignore                    # excludes node_modules, dist, .env, logs
├── server/
│   ├── .env.example              # documented environment template
│   ├── package.json
│   └── src/
│       ├── index.js              # HTTP server, DB connect, seed, Socket.IO
│       ├── app.js                # Express app, routes, static SPA serving
│       ├── seed.js               # demo users and shipments
│       ├── socket.js             # Socket.IO setup and broadcasts
│       ├── config/               # constants, database connection
│       ├── middleware/           # JWT auth, Zod validation
│       ├── models/               # User, Shipment schemas
│       ├── routes/               # auth, shipments, agents, dashboard
│       └── utils/                # pricing, tracking IDs, sanitizing, errors
└── client/
    ├── index.html
    ├── vite.config.js            # dev proxy for /api and /socket.io
    ├── package.json
    └── src/
        ├── App.jsx               # application routes
        ├── components/           # navbar, footer, modal, timeline, badges…
        ├── context/              # auth and toast providers
        ├── lib/                  # API client, socket, formatters
        ├── pages/                # public, admin and agent pages
        └── styles/               # design system and responsive layers
```

---

## API reference

Base URL: `http://localhost:5000/api`

### Public

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `POST` | `/shipments` | Create a booking |
| `GET` | `/shipments/track/:trackingId` | Track a shipment |
| `POST` | `/shipments/track/:trackingId/feedback` | Submit delivery feedback |

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/login` | Sign in and receive a JWT |
| `GET` | `/auth/me` | Get the current user |

### Admin

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/dashboard/stats` | Dashboard KPIs, charts and recent activity |
| `GET` | `/agents` | List agents with performance stats |
| `POST` | `/agents` | Create a delivery agent |
| `PUT` | `/agents/:id` | Update an agent or toggle active state |
| `PUT` | `/shipments/:id/assign` | Assign or reassign an agent |

### Admin + agent

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/shipments` | List shipments (agents see only their own) |
| `GET` | `/shipments/:id` | Shipment details |
| `PUT` | `/shipments/:id/status` | Advance status with optional note/location |

Authenticated requests use:

```
Authorization: Bearer <token>
```

### Example: book a shipment

```bash
curl -X POST http://localhost:5000/api/shipments \
  -H "Content-Type: application/json" \
  -d '{
    "sender": {
      "name": "Aditi Rao",
      "phone": "9812345670",
      "address": { "line": "12 MG Road", "city": "Mumbai", "state": "Maharashtra", "pincode": "400001" }
    },
    "receiver": {
      "name": "Rohan Verma",
      "phone": "9823456781",
      "address": { "line": "88 Park Street", "city": "Bengaluru", "state": "Karnataka", "pincode": "560001" }
    },
    "parcel": { "type": "Parcel", "weight": 2, "description": "Books" },
    "service": "Express"
  }'
```

---

## Real-time updates

- The client connects to Socket.IO on the same origin.
- A tracking page emits `track` with its tracking ID.
- After every booking or status change, the API emits:

```json
{
  "trackingId": "SR-261211-5B2R",
  "status": "Delivered",
  "updatedAt": "2026-12-11T12:30:00.000Z"
}
```

- Dashboards and tracking pages refresh affected data automatically, with a toast and live indicator.

---

## Data models

### User

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required |
| `email` | String | Unique, lowercase |
| `passwordHash` | String | bcrypt hash, never returned |
| `role` | String | `admin` or `agent` |
| `phone`, `city`, `vehicle` | String | Agent profile details |
| `active` | Boolean | Deactivated agents cannot sign in or be assigned |

### Shipment

| Field | Type | Notes |
| --- | --- | --- |
| `trackingId` | String | Unique, auto-generated |
| `sender`, `receiver` | Object | Name, phone, email, address |
| `parcel` | Object | Type, weight, description, declared value |
| `service` | String | Standard, Express or Same Day |
| `charges` | Number | Calculated server-side |
| `estimatedDelivery` | Date | Calculated from service |
| `status` | String | Current lifecycle status |
| `statusHistory` | Array | Status, location, note, updatedBy, time |
| `assignedAgent` | ObjectId | References `User` |
| `deliveredAt` | Date | Set when delivered |
| `feedback` | Object | `{ rating, comment, createdAt }` |

---

## Available scripts

From the project root:

| Command | Description |
| --- | --- |
| `npm run dev` | Run API and React app together |
| `npm run dev -w server` | API only, with nodemon |
| `npm run dev -w client` | React app only, with Vite |
| `npm run build` | Build the production React bundle |
| `npm start` | Start the API and serve `client/dist` if present |
| `npm run seed` | Seed users and shipments |
| `npm run seed -- --force` | Clear shipments and reseed |

---

## Production build

```bash
npm run build
npm start
# open http://localhost:5000
```

Express serves the SPA and the API from one origin. The client uses relative `/api` paths, so no extra proxy is needed.

---

## Deployment

A single web service is the simplest deployment model.

### 1. Database — MongoDB Atlas

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow access from your host.
3. Copy the connection string into `MONGODB_URI`.

### 2. App — Render / Railway / similar

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `MONGODB_URI` — Atlas connection string
  - `JWT_SECRET` — a long random string
  - `JWT_EXPIRES_IN` — e.g. `7d`
  - `CLIENT_URL` — your deployed URL
  - `NODE_ENV=production`

The server seeds demo users and shipments automatically when the database is empty. Use Atlas for persistence — the in-memory database is not durable and is not suitable for production.

---

## Publish to GitHub

The repository is already prepared with a `.gitignore` that excludes `node_modules/`, `dist/`, `.env`, logs and MongoDB binaries.

```bash
cd "C:\Users\adith\OneDrive\Documents\Default Project"

git init
git add .
git commit -m "Initial commit: SwiftRoute courier management system"
git branch -M main

# create an empty repository on GitHub first, then:
git remote add origin https://github.com/adith-k-git/swiftroute-courier-management.git
git push -u origin main
```

Before pushing, confirm that no secrets are staged:

```bash
git status
git ls-files | findstr /i ".env"
```

You should only see `server/.env.example` — never `server/.env`.

---

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- JWT protects all staff endpoints; role checks guard admin-only routes.
- Login, booking and feedback endpoints are rate-limited.
- Public tracking responses mask customer phone numbers.
- Helmet sets security headers; CORS is restricted through `CLIENT_URL`.
- Always replace `JWT_SECRET` and demo credentials before deploying publicly.

---

## Limitations

- The default in-memory database is for demos only and resets on restart.
- Customers do not have accounts; bookings are tracked by tracking ID.
- Payments are not integrated — charges are calculated for demonstration.
- This is an academic project, not a production logistics service.

---

## Author

**Adith K**
BCA Project — SwiftRoute Courier Management System

- GitHub: [@adith-k-git](https://github.com/adith-k-git)
- Repository: [swiftroute-courier-management](https://github.com/adith-k-git/swiftroute-courier-management)

---

If you found this project useful, consider giving it a ⭐ on GitHub.
