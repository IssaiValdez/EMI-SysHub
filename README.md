# EMI-SysHub

MVP gratuito de una app web/PWA para estudiantes de Ingeniería de Sistemas.

Stack: Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (Auth + PostgreSQL + RLS).

## Requisitos

- Node.js 20+
- Cuenta gratuita de Supabase
- Opcional: cuenta de Notion / Microsoft para integraciones
- Opcional: API key gratuita de Groq / OpenRouter / Gemini

## Instalación local

1. Instala dependencias:

```bash
npm install
```

2. Copia las variables de entorno:

```bash
cp .env.example .env.local
```

Completa los valores (al menos los de Supabase).

3. Crea un proyecto en Supabase (plan free) y ejecuta el schema en el SQL Editor.

4. Configura Auth en Supabase (Email/Password u OAuth).

5. Levanta el entorno:

```bash
npm run dev
```

6. Abre <http://localhost:3000>

## Integraciones (opcionales)

- Notion: crea una integration OAuth y configura `NOTION_CLIENT_ID`, `NOTION_CLIENT_SECRET`, `NOTION_REDIRECT_URI`.
- OneDrive: registra una app en Microsoft Entra ID con redirect URI y scopes `Files.Read.All offline_access User.Read`.
- IA: configura `AI_BASE_URL`, `AI_API_KEY` y `AI_MODEL`, o permite que el usuario ingrese su propia key desde `/settings`.

## Deploy gratis (Vercel + Supabase)

1. Sube el repositorio a GitHub.
2. Importa el proyecto en Vercel (plan Hobby).
3. Configura las mismas variables de entorno en Vercel.
4. Ejecuta `supabase/schema.sql` en Supabase.
5. Actualiza redirect URIs de Notion/Microsoft con el dominio de Vercel.

## Scripts

- `npm run dev`: desarrollo
- `npm run build`: build de producción (debe compilar sin errores de TypeScript)
- `npm run start`: servir build
- `npm run lint`: lint
