# Database Schema & Entity-Relationship Diagram

**Target RDBMS**: PostgreSQL (managed via SQLAlchemy + Alembic migrations).

## Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o| user_profiles : has
    users ||--o{ bmi_records : logs
    users ||--o{ mental_health_assessments : completes
    users ||--o{ ml_predictions : receives
    users ||--o{ consent_records : grants
    mental_health_assessments ||--o{ assessment_responses : contains

    users {
        uuid id PK
        string email UK
        string password_hash
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    user_profiles {
        uuid id PK
        uuid user_id FK
        string first_name
        string last_name
        date date_of_birth
        string sex
        float height_cm
        float weight_kg
        float avg_sleep_hours
        string physical_activity_level
        string exercise_frequency
        string education_level
        string income_category
        datetime created_at
        datetime updated_at
    }

    bmi_records {
        uuid id PK
        uuid user_id FK
        float height_cm
        float weight_kg
        float bmi_value
        string category
        datetime recorded_at
    }

    mental_health_assessments {
        uuid id PK
        uuid user_id FK
        string assessment_type
        integer total_score
        string severity_band
        boolean screening_positive
        datetime completed_at
    }

    assessment_responses {
        uuid id PK
        uuid assessment_id FK
        integer question_number
        integer response_value
    }

    ml_predictions {
        uuid id PK
        uuid user_id FK
        string model_name
        string model_version
        string status
        float predicted_probability
        boolean predicted_label
        jsonb feature_snapshot
        jsonb explanation_payload
        datetime created_at
    }

    consent_records {
        uuid id PK
        uuid user_id FK
        string consent_type
        string consent_version
        boolean granted
        datetime granted_at
        datetime revoked_at
    }
```

---

## Table Specifications & Indexes

1. **`users`**:
   - Primary authentication identity. Never stores plain-text passwords (`password_hash` via `bcrypt`).
   - Indexes: unique index on `email`.
2. **`user_profiles`**:
   - 1-to-1 with `users` (`user_id` unique FK, `ON DELETE CASCADE`).
   - Age is computed dynamically from `date_of_birth` rather than stored redundantly.
   - Optional socioeconomic fields (`education_level`, `income_category`) are nullable and collected only with consent for research alignment.
3. **`bmi_records`**:
   - Stores historical BMI entries (`user_id` FK, indexed on `(user_id, recorded_at DESC)`).
4. **`mental_health_assessments`**:
   - Stores PHQ-9 summary score (`0–27`), severity band (`Minimal`, `Mild`, `Moderate`, `Moderately severe`, `Severe`), and binary research threshold flag (`screening_positive = total_score >= 10`).
   - Indexed on `(user_id, completed_at DESC)`.
5. **`assessment_responses`**:
   - Stores individual item scores (`question_number` 1–9, `response_value` 0–3) linked to `mental_health_assessments.id` (`ON DELETE CASCADE`).
   - **Research Integrity Rule**: Item responses are never passed as features to ML models predicting `screening_positive`.
6. **`ml_predictions`**:
   - Logs ML inference requests, `model_name` (`logistic_regression`, `decision_tree`, `random_forest`, `svm`, `xgboost`), `model_version`, `status` (`pending_validation` vs `active`), and optional `explanation_payload` (SHAP values once validated).
7. **`consent_records`**:
   - Tracks explicit user consent (`wellness_platform`, `research_ml_opt_in`, `socioeconomic_data`) with version and timestamps.
