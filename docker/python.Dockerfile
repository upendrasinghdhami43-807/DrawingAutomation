FROM ghcr.io/astral-sh/uv:python3.13-trixie-slim
ARG UID=1000
RUN useradd --create-home --uid $UID app \
 && mkdir -p /opt/venv /data && chown app:app /opt/venv /data
ENV UV_PROJECT_ENVIRONMENT=/opt/venv UV_LINK_MODE=copy
USER app
WORKDIR /app
