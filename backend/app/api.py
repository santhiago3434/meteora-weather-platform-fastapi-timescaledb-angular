"""Rotas da API, agrupadas sob o prefixo /api."""
import json

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse
from sqlalchemy import text

from . import openmeteo
from .db import engine
from .redis_client import redis_client

api_router = APIRouter(prefix="/api")


@api_router.get("/health")
async def health() -> JSONResponse:
    """Health-check: verifica a API e suas dependências (banco e Redis)."""
    checks = {"database": "ok", "redis": "ok"}
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception:
        checks["database"] = "error"
    try:
        await redis_client.ping()
    except Exception:
        checks["redis"] = "error"
    healthy = all(value == "ok" for value in checks.values())
    return JSONResponse(
        status_code=200 if healthy else 503,
        content={"status": "ok" if healthy else "degraded", "checks": checks},
    )


@api_router.get("/weather")
async def weather(
    lat: float = Query(-23.55, description="Latitude"),
    lon: float = Query(-46.63, description="Longitude"),
    city: str = Query("São Paulo, SP", description="Nome exibido do local"),
) -> JSONResponse:
    """Clima atual + previsão (Open-Meteo), com cache no Redis e histórico no TimescaleDB."""
    cache_key = f"wx:{round(lat, 2)},{round(lon, 2)}"

    # 1) Tenta o cache (clima muda devagar; ~10 min é suficiente).
    try:
        cached = await redis_client.get(cache_key)
        if cached:
            return JSONResponse(content=json.loads(cached))
    except Exception:
        pass

    # 2) Busca na Open-Meteo e transforma para o formato do frontend.
    data = await openmeteo.fetch(lat, lon)
    bundle = openmeteo.to_bundle(data, city)

    # 3) Guarda a leitura na hypertable (série temporal) — best-effort.
    try:
        cur = data.get("current", {})
        async with engine.begin() as conn:
            await conn.execute(
                text(
                    """
                    INSERT INTO weather_samples
                        (time, city, latitude, longitude, temperature, apparent, humidity, wind, weather_code)
                    VALUES (now(), :city, :lat, :lon, :t, :a, :h, :w, :c)
                    """
                ),
                {
                    "city": city, "lat": lat, "lon": lon,
                    "t": cur.get("temperature_2m"), "a": cur.get("apparent_temperature"),
                    "h": cur.get("relative_humidity_2m"), "w": cur.get("wind_speed_10m"),
                    "c": cur.get("weather_code"),
                },
            )
    except Exception:
        pass

    # 4) Cacheia por 10 min — best-effort.
    try:
        await redis_client.set(cache_key, json.dumps(bundle), ex=600)
    except Exception:
        pass

    return JSONResponse(content=bundle)


@api_router.get("/geocode")
async def geocode(
    q: str = Query(..., min_length=2, description="Nome da cidade a buscar"),
) -> JSONResponse:
    """Busca de cidades (Open-Meteo Geocoding) → lista de {name, lat, lon}."""
    try:
        results = await openmeteo.geocode(q)
    except Exception:
        results = []
    return JSONResponse(content=results)


@api_router.get("/tides")
async def tides(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
) -> JSONResponse:
    """Tábua de marés (Open-Meteo Marine). Lista vazia = localização não costeira."""
    try:
        result = await openmeteo.tides(lat, lon)
    except Exception:
        result = []
    return JSONResponse(content=result)
