"""Bearer token authentication for internal drawing service routes."""

import secrets
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from drawing.config import DrawingSettings, get_settings

bearer_scheme = HTTPBearer(auto_error=False)


def verify_service_token(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    settings: Annotated[DrawingSettings, Depends(get_settings)],
) -> None:
    """Require a matching Bearer token on internal ``/v1/*`` endpoints."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized",
        )
    expected = settings.drawing_service_token.get_secret_value()
    if not secrets.compare_digest(credentials.credentials, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized",
        )
