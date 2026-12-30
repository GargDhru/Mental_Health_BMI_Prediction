# API Contracts (REST — FastAPI)

Base URL: `/api/v1`  
Authentication: Bearer JWT (`Authorization: Bearer <token>`) for all protected routes.

---

## 1. Health & Metadata
- `GET /health` → `200 OK`: `{ "status": "ok", "service": "mindbody-ai-api" }`

## 2. Authentication (`/api/v1/auth`)
- `POST /auth/register` → `201 Created`: Register user with email, password, and required platform consent. Returns JWT + user summary.
- `POST /auth/login` → `200 OK`: Authenticate email + password. Returns JWT + user summary.
- `POST /auth/logout` → `200 OK`: Client-side token discard confirmation / audit hook.
- `GET /auth/me` → `200 OK`: Return current authenticated user.

## 3. User Profile & Consent (`/api/v1/users`)
- `GET /users/profile` → `200 OK`: Retrieve user profile & consent status.
- `PUT /users/profile` → `200 OK`: Update personal, lifestyle, and optional socioeconomic fields.
- `POST /users/consent` → `200 OK`: Record or update informed consent preferences.
- `DELETE /users/account` → `204 No Content`: Permanently delete user account and all associated health/assessment records (`CASCADE`).

## 4. BMI Analysis (`/api/v1/bmi`)
- `POST /bmi/calculate` → `201 Created`: Validate `height_cm` and `weight_kg`, compute BMI (`weight_kg / (height_cm / 100)^2`), classify adult category, persist record, and return result + interpretation.
- `GET /bmi/history` → `200 OK`: Return chronological BMI records for trend visualization.

## 5. Mental Wellness Assessment (`/api/v1/assessments`)
- `POST /assessments/phq9` → `201 Created`: Validate 9 responses (each `0–3`), compute total (`0–27`), assign severity band, persist assessment + responses, and return result with screening disclaimer & support resources.
- `GET /assessments/history` → `200 OK`: Return past PHQ-9 assessments.
- `GET /assessments/{assessment_id}` → `200 OK`: Return a single assessment with item-level responses (owner-checked).

## 6. ML Predictions & Explainability (`/api/v1/predictions`)
- `GET /predictions/status` → `200 OK`: Returns `{ "status": "pending_research_validation", "message": "ML model integration is pending research validation.", "supported_models": [...] }`.
- `POST /predictions/evaluate` → `200 OK` (or `503` / structured placeholder): Validates input schema (demographics, BMI, lifestyle — **never** PHQ-9 items) and returns honest placeholder status until validated NHANES models are registered.
- `GET /predictions/explainability/{prediction_id}` → `200 OK`: Returns SHAP/feature contribution structure (or placeholder state while pending validation).

## 7. Dashboard & Recommendations (`/api/v1/dashboard`, `/api/v1/recommendations`)
- `GET /dashboard/summary` → `200 OK`: Aggregates real persisted user data (latest BMI, BMI count/trend, latest PHQ-9, sleep & activity summary, ML status). Returns explicit `null` / empty states when no records exist.
- `GET /recommendations` → `200 OK`: Generates general educational wellness guidance (sleep, physical activity, nutrition, stress management, professional support) based on persisted BMI category and lifestyle inputs.
