from decimal import Decimal
from pathlib import Path

import httpx
import pytest

from api.config import ApiSettings, get_settings
from api.main import app, get_db_health


def test_api_settings_masks_secrets(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://drawing:supersecret@db:5432/drawing")
    monkeypatch.setenv("DRAWING_SERVICE_TOKEN", "tokensecret123")
    monkeypatch.setenv("ADMIN_KEY", "adminsecret1234567890")
    get_settings.cache_clear()
    try:
        settings = ApiSettings()  # type: ignore[call-arg]
        rendered = repr(settings)
        assert "supersecret" not in rendered
        assert "tokensecret123" not in rendered
        assert "adminsecret1234567890" not in rendered
        assert settings.ai_monthly_budget_usd == Decimal("5.00")
        assert settings.ai_daily_budget_usd == Decimal("0.50")
        assert settings.storage_local_dir == Path("/data")
    finally:
        get_settings.cache_clear()


async def test_healthz_reports_ok_against_postgres() -> None:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "api", "database": "ok"}


async def test_healthz_reports_503_when_database_fails() -> None:
    async def unhealthy_db() -> bool:
        return False

    app.dependency_overrides[get_db_health] = unhealthy_db
    try:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/healthz")
        assert response.status_code == 503
        assert response.json() == {"status": "degraded", "service": "api", "database": "error"}
    finally:
        app.dependency_overrides.clear()
