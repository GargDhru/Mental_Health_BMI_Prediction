import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.connection import Base, get_db
from app.main import app


@pytest.fixture()
def client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _register_and_auth(client: TestClient, email: str = "alex@example.com") -> dict[str, str]:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "first_name": "Alex",
            "last_name": "Morgan",
            "consent_granted": True,
        },
    )
    assert res.status_code == 201
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_register_requires_consent(client: TestClient) -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": "noconsent@example.com",
            "password": "StrongPassword123!",
            "first_name": "No",
            "last_name": "Consent",
            "consent_granted": False,
        },
    )
    assert res.status_code == 400


def test_auth_login_and_me(client: TestClient) -> None:
    headers = _register_and_auth(client)
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "alex@example.com"

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "alex@example.com", "password": "StrongPassword123!"},
    )
    assert login.status_code == 200
    assert "access_token" in login.json()


def test_profile_update_and_age_calculation(client: TestClient) -> None:
    headers = _register_and_auth(client)
    update = client.put(
        "/api/v1/users/profile",
        headers=headers,
        json={
            "date_of_birth": "1995-06-15",
            "sex": "female",
            "avg_sleep_hours": 6.5,
            "physical_activity_level": "moderate",
            "socioeconomic_opt_in": True,
            "education_level": "college_graduate",
        },
    )
    assert update.status_code == 200
    data = update.json()
    assert data["calculated_age"] is not None
    assert data["avg_sleep_hours"] == 6.5
    assert data["education_level"] == "college_graduate"


def test_bmi_calculate_and_history(client: TestClient) -> None:
    headers = _register_and_auth(client)
    calc = client.post(
        "/api/v1/bmi/calculate",
        headers=headers,
        json={"height_cm": 175.0, "weight_kg": 70.0},
    )
    assert calc.status_code == 201
    body = calc.json()
    assert body["bmi_value"] == 22.9
    assert body["category"] == "Normal weight"

    hist = client.get("/api/v1/bmi/history", headers=headers)
    assert hist.status_code == 200
    assert len(hist.json()) == 1


def test_phq9_submission_and_scoring(client: TestClient) -> None:
    headers = _register_and_auth(client)
    # 5 items * 2 + 4 items * 1 = 14 (Moderate, screening_positive=True)
    responses = [2, 2, 2, 2, 2, 1, 1, 1, 1]
    res = client.post("/api/v1/assessments/phq9", headers=headers, json={"responses": responses})
    assert res.status_code == 201
    data = res.json()
    assert data["total_score"] == 14
    assert data["severity_band"] == "Moderate"
    assert data["screening_positive"] is True
    assert data["has_self_harm_flag"] is True


def test_ml_placeholder_and_dashboard_summary(client: TestClient) -> None:
    headers = _register_and_auth(client)
    status_res = client.get("/api/v1/predictions/status")
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "pending_research_validation"

    eval_res = client.post(
        "/api/v1/predictions/evaluate",
        headers=headers,
        json={"model_name": "xgboost", "age": 30, "bmi": 22.9},
    )
    assert eval_res.status_code == 200
    assert eval_res.json()["predicted_probability"] is None
    assert eval_res.json()["status"] == "pending_research_validation"

    dash = client.get("/api/v1/dashboard/summary", headers=headers)
    assert dash.status_code == 200
    assert dash.json()["latest_bmi"] is None
    assert dash.json()["latest_assessment"] is None


def test_account_deletion(client: TestClient) -> None:
    headers = _register_and_auth(client)
    del_res = client.delete("/api/v1/users/account", headers=headers)
    assert del_res.status_code == 204
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 401


def test_unauthorized_access_blocked(client: TestClient) -> None:
    assert client.get("/api/v1/users/profile").status_code == 401
    assert client.get("/api/v1/bmi/history").status_code == 401
    assert client.get("/api/v1/assessments/history").status_code == 401
    assert client.get("/api/v1/dashboard/summary").status_code == 401


def test_cross_user_assessment_isolation(client: TestClient) -> None:
    headers_a = _register_and_auth(client, email="usera@example.com")
    headers_b = _register_and_auth(client, email="userb@example.com")

    created = client.post(
        "/api/v1/assessments/phq9",
        headers=headers_a,
        json={"responses": [0, 1, 0, 1, 0, 0, 1, 0, 0]},
    )
    assert created.status_code == 201
    assessment_id = created.json()["id"]

    # User B must not be able to read User A's assessment
    forbidden = client.get(f"/api/v1/assessments/{assessment_id}", headers=headers_b)
    assert forbidden.status_code == 404


def test_research_summary_endpoint(client: TestClient) -> None:
    res = client.get("/api/v1/predictions/research-summary")
    assert res.status_code == 200
    body = res.json()
    assert "available" in body
