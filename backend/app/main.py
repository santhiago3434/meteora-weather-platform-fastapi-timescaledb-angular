"""Ponto de entrada da API Meteora (FastAPI)."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import api_router
from .config import settings
from .db import engine, init_db
from .redis_client import redis_client


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Ciclo de vida: prepara o banco ao subir e libera conexões ao desligar."""
    try:
        await init_db()
    except Exception as exc:  # não derruba a API se o banco ainda estiver iniciando
        print(f"[meteora] init_db falhou (segue mesmo assim): {exc}")
    yield
    await engine.dispose()
    await redis_client.aclose()


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
async def root() -> dict:
    """Rota raiz — liveness simples (a API está no ar?)."""
    return {"service": settings.app_name, "status": "online"}
