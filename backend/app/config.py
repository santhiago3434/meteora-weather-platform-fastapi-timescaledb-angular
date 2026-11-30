"""Configurações da aplicação, carregadas de variáveis de ambiente."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Meteora API"

    # Conexões — sobrescritas por variáveis de ambiente no docker-compose.
    database_url: str = "postgresql+asyncpg://meteora:meteora@db:5432/meteora"
    redis_url: str = "redis://redis:6379/0"

    # Origem do frontend Angular (para o CORS em desenvolvimento).
    frontend_origin: str = "http://localhost:4200"


settings = Settings()
