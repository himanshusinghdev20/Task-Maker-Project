# ⚡ TaskManager — Scalable REST API with Auth & RBAC

A full-stack task management application built with **Node.js + Express** (backend) and **React + Vite** (frontend), featuring JWT authentication, role-based access control, and a complete CRUD interface.

---

## 📁 Project Structure

```
taskmanager/
├── backend/               # Express.js REST API
│   ├── src/
│   │   ├── config/        # DB config, Swagger docs
│   │   ├── controllers/   # Business logic (auth, tasks, users)
│   │   ├── middleware/    # Auth, error handling, validation
│   │   ├── models/        # Sequelize models (User, Task)
│   │   ├── routes/v1/     # API versioned routes
│   │   ├── utils/         # JWT, logger, response helpers, seeder
│   │   ├── validators/    # express-validator schemas
│   │   ├── app.js         # Express app config
│   │   └── server.js      # Entry point
│   ├── .env               # Environment variables
│   └── package.json
├── frontend/              # React + Vite SPA
│   ├── src/
│   │   ├── components/    # Layout, LoadingSpinner
│   │   ├── context/       # AuthContext (global auth state)
│   │   ├── pages/         # Login, Register, Dashboard, Tasks, Admin
│   │   ├── services/      # Axios API client with interceptors
│   │   ├── App.jsx        # Routes + auth guards
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── docker-compose.yml     # Full stack with one command
├── SCALABILITY.md         # Architecture & scaling notes
└── README.md
```

---

## 🚀 Quick Start

### Option A — Manual Setup

**Prerequisites:** Node.js 18+

**1. Backend**
```bash
cd backend
npm install
# Edit .env if needed (defaults work out of the box with SQLite)
npm start
# Server: http://localhost:5000
# API Docs: http://localhost:5000/api-docs
```

**2. Frontend**
```bash
cd frontend
npm install
npm run dev
# App: http://localhost:3000
```

### Option B — Docker Compose
```bash
docker-compose up --build
# App: http://localhost:3000
# API: http://localhost:5000
```

---

## 🔑 Default Credentials

| Role  | Email                     | Password     |
|-------|---------------------------|--------------|
| Admin | admin@taskmanager.com     | Admin@1234   |

Register new users via `/register` page or `POST /api/v1/auth/register`.

---

## 🌐 API Endpoints

### Auth — `/api/v1/auth`
| Method | Route              | Access  | Description          |
|--------|--------------------|---------|----------------------|
| POST   | /register          | Public  | Create account       |
| POST   | /login             | Public  | Login, get tokens    |
| POST   | /refresh           | Public  | Refresh access token |
| POST   | /logout            | Private | Invalidate tokens    |
| GET    | /me                | Private | Get own profile      |
| PATCH  | /change-password   | Private | Change password      |

### Tasks — `/api/v1/tasks`
| Method | Route        | Access        | Description              |
|--------|--------------|---------------|--------------------------|
| GET    | /            | Private       | List tasks (paginated)   |
| GET    | /stats       | Private       | Task stats               |
| GET    | /:id         | Private       | Get single task          |
| POST   | /            | Private       | Create task              |
| PUT    | /:id         | Private       | Update task              |
| DELETE | /:id         | Private       | Delete task              |

### Users — `/api/v1/users` (Admin only)
| Method | Route              | Access | Description        |
|--------|--------------------|--------|--------------------|
| GET    | /                  | Admin  | List all users     |
| GET    | /:id               | Admin  | Get user details   |
| PATCH  | /:id/role          | Admin  | Change user role   |
| PATCH  | /:id/toggle-status | Admin  | Activate/deactivate|
| DELETE | /:id               | Admin  | Delete user        |

### Query Parameters (Tasks)
- `page`, `limit` — Pagination
- `status` — Filter: `todo` | `in_progress` | `completed` | `cancelled`
- `priority` — Filter: `low` | `medium` | `high` | `urgent`
- `search` — Search in title/description
- `sortBy`, `order` — Sorting

---

## 🔒 Security

- **Password hashing** via `bcryptjs` (salt rounds: 12)
- **JWT access tokens** (7d) + refresh tokens (30d) with token rotation
- **Input sanitization** via `express-validator`
- **Rate limiting** — 100 req/15 min per IP
- **Helmet** — Security headers (XSS, clickjacking, etc.)
- **CORS** — Configurable allowed origins
- **Role-based access** — Users only see/edit their own tasks; Admins see all
- **Token invalidation** — Refresh tokens stored and cleared on logout

---

## 🗄️ Database Schema

```sql
-- Users
id          UUID PRIMARY KEY
name        VARCHAR(100) NOT NULL
email       VARCHAR(255) UNIQUE NOT NULL
password    VARCHAR (bcrypt hashed)
role        ENUM('user', 'admin') DEFAULT 'user'
isActive    BOOLEAN DEFAULT true
lastLogin   DATETIME
refreshToken TEXT

-- Tasks
id          UUID PRIMARY KEY
title       VARCHAR(200) NOT NULL
description TEXT
status      ENUM('todo','in_progress','completed','cancelled') DEFAULT 'todo'
priority    ENUM('low','medium','high','urgent') DEFAULT 'medium'
dueDate     DATETIME
tags        TEXT (JSON array)
userId      UUID FK -> users.id
```

**Switching databases:** Change `DB_DIALECT` in `.env` to `postgres` or `mysql` and add `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`. Install the respective driver (`pg` or `mysql2`). Sequelize abstracts everything else.

---

## 📖 API Documentation

Swagger UI is available at **http://localhost:5000/api-docs** when the backend is running.

A Postman collection is included at `backend/TaskManager.postman_collection.json`.

---

## 🏗️ Scalability

See [SCALABILITY.md](./SCALABILITY.md) for the full write-up. Key points:

- **Modular structure** — Each domain (auth, tasks, users) is a self-contained module; new entities follow the same pattern in minutes
- **DB-agnostic** — Sequelize supports SQLite (dev), PostgreSQL, and MySQL with zero code changes
- **Stateless API** — JWT means any instance can serve any request; ready for horizontal scaling
- **Ready for Redis** — Token store and caching layer can be dropped in (see `SCALABILITY.md`)
- **Docker ready** — `docker-compose.yml` provided

---

## 🛠️ Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Runtime   | Node.js 18+                             |
| Framework | Express.js 4                            |
| Database  | SQLite (dev) / PostgreSQL / MySQL (prod)|
| ORM       | Sequelize 6                             |
| Auth      | JWT (jsonwebtoken) + bcryptjs           |
| Validation| express-validator                       |
| Security  | helmet, cors, express-rate-limit        |
| Docs      | Swagger UI (swagger-ui-express)         |
| Frontend  | React 18 + Vite                         |
| Routing   | React Router v6                         |
| HTTP      | Axios (with interceptors)               |
| UI        | Custom CSS (no framework dependency)    |
