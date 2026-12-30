"""FastAPI entry point for the public API service."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.responses import JSONResponse

from api.db.session import check_database, dispose_engine, get_engine
from contracts import ApiHealthResponse


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None]:
    """Manage API startup and graceful database pool shutdown."""
    try:
        yield
    finally:
        await dispose_engine()


app = FastAPI(title="DrawingAutomation API", version="0.1.0", lifespan=lifespan)


async def get_db_health() -> bool:
    """Check database reachability for ``/healthz``."""
    return await check_database(get_engine())


@app.get("/healthz", response_model=ApiHealthResponse)
async def healthz(
    db_ok: Annotated[bool, Depends(get_db_health)],
) -> ApiHealthResponse | JSONResponse:
    """Report API and PostgreSQL health status."""
    if db_ok:
        return ApiHealthResponse(status="ok", database="ok")
    payload = ApiHealthResponse(status="degraded", database="error")
    return JSONResponse(status_code=503, content=payload.model_dump())
