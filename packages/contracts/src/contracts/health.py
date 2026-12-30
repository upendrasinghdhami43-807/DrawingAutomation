"""Health check response models."""

from typing import Final, Literal

from pydantic import BaseModel, ConfigDict

ENGINE_VERSION: Final[str] = "0.1.0"


class DrawingHealthResponse(BaseModel):
    """Response payload for ``GET /healthz`` on the drawing service."""

    model_config = ConfigDict(extra="forbid")

    status: Literal["ok"] = "ok"
    engine_version: str = ENGINE_VERSION


class ApiHealthResponse(BaseModel):
    """Response payload for ``GET /healthz`` on the public API service."""

    model_config = ConfigDict(extra="forbid")

    status: Literal["ok", "degraded"]
    service: Literal["api"] = "api"
    database: Literal["ok", "error"]
