from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .core.config import settings
from .db.database import engine, Base
from .api.routes import auth_router, categories_router, transactions_router
from .models import User, CategoryBudget, Transaction

# Create tables
Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown


app = FastAPI(
    title=settings.APP_NAME,
    description="Personal Budget Management API with JWT Authentication",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request, call_next):
    auth_header = request.headers.get("Authorization")
    print(f"--> [REQ] {request.method} {request.url.path} | Auth: {auth_header}", flush=True)
    response = await call_next(request)
    print(f"<-- [RES] {request.method} {request.url.path} | Status: {response.status_code}", flush=True)
    return response

# Include routers
app.include_router(auth_router)
app.include_router(categories_router)
app.include_router(transactions_router)


@app.get("/", tags=["Root"])
def read_root():
    """API health check."""
    return {
        "message": "Welcome to FinFlow API",
        "version": "1.0.0"
    }
