"""FastAPI entry point for the internal drawing service."""

from fastapi import APIRouter, Depends, FastAPI

from contracts import ENGINE_VERSION, DrawingHealthResponse
from drawing.auth import verify_service_token

app = FastAPI(title="DrawingAutomation Engine", version=ENGINE_VERSION)

v1_router = APIRouter(prefix="/v1", dependencies=[Depends(verify_service_token)])


@app.get("/healthz", response_model=DrawingHealthResponse)
async def healthz() -> DrawingHealthResponse:
    """Report service health and geometry engine version."""
    return DrawingHealthResponse()


@v1_router.get("/solvers")
async def list_solvers() -> dict[str, list[dict[str, object]]]:
    """Placeholder solver registry endpoint until Phase 1.6."""
    return {"solvers": []}


app.include_router(v1_router)
