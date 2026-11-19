# JARVIS - Asistente Personal Inteligente

## Stack
- **Backend**: Cloudflare Worker (TypeScript)
- **AI**: Cloudflare Workers AI — modelo `@cf/zai-org/glm-4.7-flash`
- **Auth + DB**: Supabase (Auth + PostgreSQL con RLS)
- **Frontend**: PWA vanilla (HTML/CSS/JS)

## Estructura
- `src/worker/` — Código del Worker (TypeScript)
- `public/` — Archivos estáticos servidos por Workers Static Assets
- `supabase/migrations/` — Esquema SQL

## Comandos
- `npm run dev` — desarrollo local con wrangler
- `npm run deploy` — desplegar a Cloudflare

## Secretos requeridos (via `wrangler secret put`)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `INVITE_CODE`

## Reglas
- NUNCA exponer secretos en el código ni en logs
- NUNCA modificar proyectos IMPERIUM ni RETRUCO
- Límite diario: 9,500 neurons (margen de seguridad sobre 10,000 free)
- Validar auth en TODAS las rutas protegidas
- RLS habilitado en TODAS las tablas
