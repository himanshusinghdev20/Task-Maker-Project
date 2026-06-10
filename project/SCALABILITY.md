# Scalability Notes — TaskManager API

## Current Architecture

```
Client (React) ──► Express API ──► SQLite/PostgreSQL
                        │
                   JWT Auth + RBAC
```

## Horizontal Scaling Strategy

### 1. Stateless API (Already Implemented)
JWT tokens are verified locally — no session store needed. Any number of API instances can run behind a load balancer, since every request is self-contained.

```
                    ┌─────────────┐
Clients ──► Nginx ──► API Server 1 ─┐
Load Balancer       API Server 2 ──► PostgreSQL (Primary)
                    API Server 3 ─┘       │
                                    PostgreSQL (Replica)
```

### 2. Database Scaling

**Connection Pooling** (already configured in `database.js`):
```js
pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
```

**Read replicas** — Route read queries to replica, writes to primary:
```js
const sequelize = new Sequelize({ replication: {
  read: [{ host: 'replica-1' }, { host: 'replica-2' }],
  write: { host: 'primary' }
}})
```

**Migrate to PostgreSQL** for production — just change `DB_DIALECT=postgres` in `.env`.

### 3. Redis Caching Layer (Drop-in Ready)

```js
// Cache task list responses — add to task.controller.js
const redis = require('redis');
const client = redis.createClient({ url: process.env.REDIS_URL });

const getTasks = async (req, res) => {
  const cacheKey = `tasks:${req.user.id}:${JSON.stringify(req.query)}`;
  const cached = await client.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));
  
  // ... fetch from DB ...
  await client.setEx(cacheKey, 300, JSON.stringify(result)); // 5 min TTL
};
```

**Redis also handles:**
- Rate limiting state (across multiple instances)
- Refresh token blacklist on logout
- Session/token store

### 4. Message Queue for Heavy Operations
For notifications, bulk exports, or email sending — add Bull/BullMQ:
```js
const Queue = require('bull');
const emailQueue = new Queue('email', { redis: REDIS_URL });
emailQueue.add({ to: user.email, type: 'welcome' });
emailQueue.process(async (job) => sendEmail(job.data));
```

### 5. Microservices Migration Path
Current modular structure maps directly to services:

```
taskmanager/
  auth-service/     ← /api/v1/auth  (Node.js)
  task-service/     ← /api/v1/tasks (Node.js)
  user-service/     ← /api/v1/users (Node.js)
  api-gateway/      ← Nginx / Express gateway
```

Each module has its own controller/model/routes — splitting is mostly moving folders.

### 6. Docker & Kubernetes

**Docker Compose** (included) — for local dev and simple deployments.

**Kubernetes** for production:
```yaml
# Horizontal Pod Autoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 2
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target: { type: Utilization, averageUtilization: 70 }
```

### 7. CDN + Frontend
React build output is static — host on:
- **Vercel / Netlify** — free tier, global CDN
- **S3 + CloudFront** — production grade
- **Nginx** — serve alongside API

### 8. Observability
- **Logging** — structured logs via `logger.js`; ship to Datadog/CloudWatch
- **Tracing** — add OpenTelemetry for distributed traces
- **Metrics** — Prometheus + Grafana (add `/metrics` endpoint)
- **Health check** — `GET /health` already implemented

## Performance Benchmarks (Estimated)

| Setup                        | Requests/sec |
|------------------------------|-------------|
| Single Node, SQLite          | ~500         |
| Single Node, PostgreSQL      | ~2,000       |
| 4 Nodes + PG + Redis cache   | ~20,000+     |
| Kubernetes + PG cluster      | ~100,000+    |

## Adding New Modules

Follow this pattern to add any new entity (e.g. `projects`):

```
src/
  models/project.model.js        ← Sequelize model
  controllers/project.controller.js ← CRUD logic
  routes/v1/project.routes.js    ← Express router
  validators/project.validator.js ← express-validator rules
```

Register in `app.js`:
```js
app.use('/api/v1/projects', projectRoutes);
```

That's it — auth middleware, error handling, pagination, and response format are all inherited automatically.
