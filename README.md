# AI CFO

Mobile-friendly financial management for Indian small businesses. Initial implementation: Expo client, FastAPI API and Supabase PostgreSQL with business-level RLS.

## Run locally

### Supabase
Create a project, enable email/password auth, and apply `database/migrations/001_initial_schema.sql` in the SQL editor. Copy the project URL and anon/publishable key.

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
cp ../.env.example .env
uvicorn app.main:app --reload
```
Set `SUPABASE_URL` and `SUPABASE_ANON_KEY`. `OPENAI_API_KEY` is optional. API docs: `http://localhost:8000/docs`.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npx expo start
```
Set `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_API_URL`. Expo public variables are not secrets. Never add a service-role or OpenAI key there.

## API
- `GET /health`: readiness/configuration flags without exposing secrets.
- `GET /api/v1/businesses`: memberships accessible to the current user.
- `POST /api/v1/businesses`: create business and owner membership.
- `GET /api/v1/transactions`: list/filter records for an authorized business.
- `POST /api/v1/transactions`: add revenue or expense.
- `GET /api/v1/dashboard`: totals calculated from actual authorized transactions.
- `POST /api/v1/ai/chat`: financial answer grounded in authorized transaction records; requires server-side OpenAI key.

All protected endpoints require `Authorization: Bearer <Supabase access token>`. A business ID alone grants no access; RLS is the final data boundary.

## Tests
```bash
cd backend && pytest
cd frontend && npx tsc --noEmit
```

Before production: configure HTTPS, Supabase email/redirects and backups; restrict CORS; add rate limiting, storage controls, audit logs, observability and deployment migrations; complete security, accounting and Indian GST review. Forecasts and AI explanations are informational, not professional advice.
