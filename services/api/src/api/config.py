"""Configuration for the public API service."""

from decimal import Decimal
from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class ApiSettings(BaseSettings):
    """Settings owned by ``services/api`` (never holds AI provider keys)."""

    model_config = SettingsConfigDict(extra="ignore")

    database_url: SecretStr
    drawing_service_url: str = "http://drawing:8001"
    drawing_service_token: SecretStr
    admin_key: SecretStr = Field(min_length=1)
    cookie_secure: bool = False
    ai_monthly_budget_usd: Decimal = Decimal("5.00")
    ai_daily_budget_usd: Decimal = Decimal("0.50")
    storage_local_dir: Path = Path("/data")


@lru_cache
def get_settings() -> ApiSettings:
    """Return cached API settings loaded from the environment."""
    return ApiSettings()  # type: ignore[call-arg]
