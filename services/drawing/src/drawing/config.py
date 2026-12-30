"""Configuration for the internal drawing engine service."""

from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class DrawingSettings(BaseSettings):
    """Settings owned by ``services/drawing`` (never holds DB credentials)."""

    model_config = SettingsConfigDict(extra="ignore")

    drawing_service_token: SecretStr
    ai_provider: Literal["fake", "gemini"] = "fake"
    gemini_api_key: SecretStr = SecretStr("")
    ai_model_fast: str = "gemini-3.5-flash-lite"
    ai_model_strong: str = "gemini-helium"
    ai_model_tts: str = "gemini-3.8-flash-lite-tts"


@lru_cache
def get_settings() -> DrawingSettings:
    """Return cached drawing service settings loaded from the environment."""
    return DrawingSettings()  # type: ignore[call-arg]
