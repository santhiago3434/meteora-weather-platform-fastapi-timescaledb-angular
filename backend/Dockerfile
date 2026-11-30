# Imagem oficial do uv, já com Python 3.12.
FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PYTHONUNBUFFERED=1

WORKDIR /app

# 1) Instala as dependências primeiro — melhora o cache de camadas do Docker.
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

# 2) Copia o código da aplicação.
COPY app ./app

EXPOSE 8000

# Em dev, o docker-compose sobrescreve este comando adicionando --reload.
CMD ["uv", "run", "--no-sync", "--no-dev", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
