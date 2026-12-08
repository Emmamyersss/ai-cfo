import httpx
from fastapi import HTTPException

from app.core.auth import user_headers
from app.core.config import settings


async def select_rows(table: str, query: dict[str, str], token: str) -> list[dict]:
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(status_code=503, detail="Database is not configured")
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{settings.supabase_url.rstrip('/')}/rest/v1/{table}", params=query, headers=user_headers(token))
    if response.status_code >= 400:
        raise HTTPException(status_code=502, detail="Database request failed")
    return response.json()


async def insert_row(table: str, data: dict, token: str) -> dict:
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(status_code=503, detail="Database is not configured")
    headers = {**user_headers(token), "Prefer": "return=representation"}
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(f"{settings.supabase_url.rstrip('/')}/rest/v1/{table}", json=data, headers=headers)
    if response.status_code >= 400:
        raise HTTPException(status_code=400, detail="Could not save record; check values and business access")
    rows = response.json()
    return rows[0] if rows else {}


async def rpc(name: str, data: dict, token: str) -> dict:
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(status_code=503, detail="Database is not configured")
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(f"{settings.supabase_url.rstrip('/')}/rest/v1/rpc/{name}", json=data, headers=user_headers(token))
    if response.status_code >= 400:
        raise HTTPException(status_code=400, detail="Could not complete database operation")
    return response.json()
