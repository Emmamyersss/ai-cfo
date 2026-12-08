from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import router
from app.core.config import settings

app = FastAPI(title="AI CFO API", version="0.1.0", description="Tenant-scoped financial management API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True, allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Authorization", "Content-Type"])
app.include_router(router)


@app.get("/health")
def health():
    return {"status": "ok", "supabase_configured": bool(settings.supabase_url and settings.supabase_anon_key), "ai_configured": bool(settings.openai_api_key)}
