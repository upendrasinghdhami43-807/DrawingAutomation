import pytest
from pydantic import ValidationError

from contracts import ENGINE_VERSION, ApiHealthResponse, DrawingHealthResponse


def test_drawing_health_defaults_and_dump() -> None:
    payload = DrawingHealthResponse()
    assert payload.model_dump() == {"status": "ok", "engine_version": ENGINE_VERSION}


def test_drawing_health_forbids_extra_fields() -> None:
    with pytest.raises(ValidationError):
        DrawingHealthResponse.model_validate(
            {"status": "ok", "engine_version": ENGINE_VERSION, "extra": True}
        )


def test_api_health_valid_states_and_forbids_extra() -> None:
    ok = ApiHealthResponse(status="ok", database="ok")
    assert ok.model_dump() == {"status": "ok", "service": "api", "database": "ok"}

    degraded = ApiHealthResponse(status="degraded", database="error")
    assert degraded.model_dump() == {
        "status": "degraded",
        "service": "api",
        "database": "error",
    }

    with pytest.raises(ValidationError):
        ApiHealthResponse.model_validate({"status": "ok", "database": "ok", "unexpected": 1})
