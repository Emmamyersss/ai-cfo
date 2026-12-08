# AI CFO — architecture

AI CFO is a multi-tenant financial workspace for Indian small businesses. The initial vertical slice uses an Expo/React Native TypeScript client, FastAPI service, and Supabase PostgreSQL with RLS.

```text
Expo app -> Supabase Auth -> access token -> FastAPI -> Supabase REST/Postgres (RLS)
                                                    -> OpenAI (server-side, optional)
```

- Auth: Supabase email/password; API validates tokens with Supabase Auth.
- Tenant isolation: all business data has `business_id`; user-scoped JWTs are forwarded to PostgREST so RLS is enforced.
- Financial precision: PostgreSQL `numeric` and Python `Decimal`.
- AI: backend only, authorized transaction context, explicit data sufficiency and informational disclaimer.

## Structure

- `frontend/`: Expo Router app with authentication, dashboard, transaction entry and AI chat.
- `backend/`: FastAPI endpoints, validation and tests.
- `database/migrations/`: Supabase schema, indexes and RLS.
- `docs/`: architecture and decisions.

## Roadmap

1. Architecture, schema, auth boundary, transaction/dashboard/AI API and Expo vertical slice.
2. Business onboarding, full expense/revenue CRUD, filtering, CSV exports and integration tests.
3. Invoices, payments, PDF output and GST configuration.
4. Forecasting, OCR, alerts, reports, audit logging, rate limits and production hardening.

Integrations requiring credentials fail clearly when unconfigured. Never put service-role or OpenAI secrets in frontend configuration.
