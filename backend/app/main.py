from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.database.connection import Base, engine
import app.database.models  # noqa: F401
from app.routers import assessments, auth, bmi, dashboard, predictions, users

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Ensure database tables exist on startup in development."""
    Base.metadata.create_all(bind=engine)
    yield


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        description=(
            "MindBody AI — Research-oriented Mental Wellness & BMI Analysis Platform API. "
            "Not a medical diagnosis system."
        ),
        openapi_url=f"{settings.api_v1_prefix}/openapi.json",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health", tags=["Health"])
    def health_check() -> dict[str, str]:
        return {"status": "ok", "service": "mindbody-ai-api"}

    prefix = settings.api_v1_prefix
    app.include_router(auth.router, prefix=prefix)
    app.include_router(users.router, prefix=prefix)
    app.include_router(bmi.router, prefix=prefix)
    app.include_router(assessments.router, prefix=prefix)
    app.include_router(predictions.router, prefix=prefix)
    app.include_router(dashboard.router, prefix=prefix)

    return app


app = create_app()
