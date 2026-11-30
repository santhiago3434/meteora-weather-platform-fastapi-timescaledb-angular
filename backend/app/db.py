"""Engine, sessão assíncrona e inicialização do banco (PostgreSQL/TimescaleDB)."""
from collections.abc import AsyncGenerator

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from .config import settings

engine = create_async_engine(settings.database_url, pool_pre_ping=True, future=True)

AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    """Dependência FastAPI: entrega uma sessão de banco por requisição."""
    async with AsyncSessionLocal() as session:
        yield session


async def init_db() -> None:
    """Cria a extensão TimescaleDB e a hypertable de leituras (idempotente)."""
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS timescaledb;"))
        await conn.execute(
            text(
                """
                CREATE TABLE IF NOT EXISTS weather_samples (
                    time         TIMESTAMPTZ      NOT NULL,
                    city         TEXT             NOT NULL,
                    latitude     DOUBLE PRECISION,
                    longitude    DOUBLE PRECISION,
                    temperature  DOUBLE PRECISION,
                    apparent     DOUBLE PRECISION,
                    humidity     DOUBLE PRECISION,
                    wind         DOUBLE PRECISION,
                    weather_code INTEGER
                );
                """
            )
        )
        # Transforma a tabela numa hypertable (o coração do TimescaleDB p/ séries temporais).
        await conn.execute(
            text("SELECT create_hypertable('weather_samples', 'time', if_not_exists => TRUE);")
        )
