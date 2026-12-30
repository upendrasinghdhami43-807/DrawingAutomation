import httpx
import pytest

from contracts import ENGINE_VERSION
from drawing.config import get_settings
from drawing.main import app


async def test_healthz_returns_ok_without_auth() -> None:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "engine_version": ENGINE_VERSION}


async def test_v1_solvers_requires_valid_bearer_token(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DRAWING_SERVICE_TOKEN", "test-token")
    get_settings.cache_clear()
    try:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            missing = await client.get("/v1/solvers")
            wrong = await client.get("/v1/solvers", headers={"Authorization": "Bearer wrong-token"})
            valid = await client.get("/v1/solvers", headers={"Authorization": "Bearer test-token"})
        assert missing.status_code == 401
        assert wrong.status_code == 401
        assert valid.status_code == 200
        assert valid.json() == {"solvers": []}
    finally:
        get_settings.cache_clear()
