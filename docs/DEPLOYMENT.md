# Deployment & Pre-Production Checklist

## 1. PostgreSQL & Migrations
1. Provision a PostgreSQL 15+ database (e.g., `mindbody_ai`).
2. Set `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL="postgresql+psycopg://<user>:<password>@<host>:5432/mindbody_ai"
   ```
3. Generate and apply Alembic migrations from `backend/`:
   ```powershell
   alembic revision --autogenerate -m "initial_schema"
   alembic upgrade head
   ```

## 2. Backend (FastAPI + Uvicorn)
- Generate a cryptographically random `JWT_SECRET_KEY` (at least 32 bytes).
- Set `APP_ENV="production"` and `DEBUG=false`.
- Restrict `CORS_ORIGINS` to your exact frontend origin(s) (HTTPS).
- Run behind an HTTPS/TLS-terminating reverse proxy (Nginx, Caddy, or cloud load balancer) with rate limiting enabled.

## 3. Frontend (React + Vite)
- Set `VITE_API_BASE_URL` to your HTTPS backend `/api/v1` endpoint.
- Build static assets:
  ```powershell
  cd frontend
  npm run build
  ```
- Serve `frontend/dist/` via CDN or static web server over HTTPS.

## 4. Privacy & Compliance Review (Required Before Production)
- Because mental wellness assessments (PHQ-9) and anthropometric data are sensitive health data, conduct a formal security & privacy review (encryption at rest, audit logging without PII, retention/deletion SLAs, and applicable regulatory compliance such as HIPAA/GDPR) prior to public launch.
