"""Cliente Redis assíncrono (cache e, futuramente, fila do Celery)."""
import redis.asyncio as redis

from .config import settings

redis_client = redis.from_url(settings.redis_url, decode_responses=True)
