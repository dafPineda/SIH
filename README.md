# SIH App

> **Nombre temporal.** Para cambiarlo, edita `APP_NAME` en [src/config/app.ts](src/config/app.ts) y el `<title>` en [index.html](index.html).

Proyecto para el **Super Intelligence Hackathon (SIH)**.

## Descripción provisional

App web personal de organización. Agrupará, en módulos independientes, la agenda (eventos y recordatorios), una lista de pendientes, un presupuesto semanal con registro de gastos y recomendaciones de SI (super inteligencia), por ejemplo recetas según ese presupuesto.

**Estado actual:** base técnica, sistema de diseño, **Módulo 1: Calendario y recordatorios** (`/calendario`), **Módulo 2: Tareas** (`/tareas`), **Módulo 3: Presupuesto semanal** (`/presupuesto`) y **Módulo 4: SI Recomendadora** (`/recomendaciones`). El resto de los módulos está pendiente.

> En desarrollo, la app inicia sesión con un usuario de prueba (ver [SUPABASE_SETUP.md](SUPABASE_SETUP.md#usuario-de-prueba-solo-desarrollo)).

## Tecnologías

| Tecnología | Uso |
|---|---|
| [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) | Interfaz |
| [Vite](https://vite.dev) | Servidor de desarrollo y build |
| [Tailwind CSS v4](https://tailwindcss.com) | Estilos (plugin `@tailwindcss/vite`, sin archivo de configuración) |
| [Supabase](https://supabase.com) (`@supabase/supabase-js`) | Base de datos PostgreSQL, autenticación y API |
| [oxlint](https://oxc.rs) | Linter (viene con la plantilla de Vite) |
| GitHub | Repositorio |
| Vercel | Despliegue (pendiente) |

## Requisitos

- **Node.js 20.19+ o 22.12+** (probado con 22.13)
- npm 10+
- Una cuenta de [Supabase](https://supabase.com) (plan Free)

## Instalación

```bash
git clone https://github.com/dafPineda/SIH.git
cd SIH
npm install
cp .env.example .env    # y completa los valores (ver abajo)
```

Después configura la base de datos siguiendo **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)**: crear el proyecto, ejecutar `supabase/schema.sql` y obtener las claves.

## Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en <http://localhost:5173> |
| `npm run build` | Revisa los tipos (`tsc -b`) y genera el build en `dist/` |
| `npm run preview` | Sirve localmente el build de `dist/` |
| `npm run lint` | Ejecuta el linter |

## Variables de entorno

Define estas variables en un archivo `.env` en la raíz del proyecto (plantilla: [.env.example](.env.example)):

| Variable | Descripción |
|---|---|
| `VITE_SUPABASE_URL` | Project URL de Supabase (`https://xxxx.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Publishable key (`sb_publishable_...`) o anon key heredada |

- `.env` está en `.gitignore` y **nunca** debe subirse.
- Reinicia `npm run dev` después de modificarlo.
- **Nunca** pongas la secret / `service_role` key en variables `VITE_`: ver [SUPABASE_SETUP.md §10](SUPABASE_SETUP.md#10-claves-que-nunca-deben-compartirse).

## Estructura de carpetas

```
.
├── supabase/
│   ├── schema.sql            # Tablas, índices, RLS y trigger de perfiles (idempotente)
│   └── seed.sql              # Recetas de prueba (opcional)
├── src/
│   ├── components/
│   │   ├── layout/           # Sidebar, PageHeader
│   │   └── ui/               # Button, Card, Badge, Chip, Checkbox... (sistema de diseño)
│   ├── config/
│   │   ├── app.ts            # Nombre temporal de la app y constantes generales
│   │   └── navigation.ts     # Menú de la barra lateral
│   ├── hooks/
│   │   └── useSupabaseHealth.ts
│   ├── layouts/
│   │   └── AppShell.tsx      # Barra lateral + contenido (responsive)
│   ├── modules/              # Una carpeta por funcionalidad (ver modules/README.md)
│   ├── pages/
│   │   ├── HomePage.tsx              # Vista general (provisional)
│   │   ├── ConnectionStatusPage.tsx  # /estado  — verificación de Supabase
│   │   ├── DesignSystemPage.tsx      # /diseno  — muestra de componentes y colores
│   │   └── NotFoundPage.tsx
│   ├── services/
│   │   └── supabase/
│   │       ├── client.ts     # Cliente único de Supabase
│   │       ├── errors.ts     # ServiceError + unwrap()
│   │       ├── health.ts     # Verificación de conexión
│   │       └── index.ts      # Exportaciones públicas
│   ├── types/
│   │   └── database.ts       # Tipos de las tablas (formato de `supabase gen types`)
│   ├── utils/                # cn() para clases, utilidades de fechas
│   ├── App.tsx               # Rutas
│   ├── main.tsx              # Punto de entrada + fuentes
│   ├── index.css             # Tailwind + tokens del sistema de diseño
│   └── vite-env.d.ts         # Tipos de import.meta.env
├── .env.example
├── SUPABASE_SETUP.md
├── vercel.json               # Redirige todas las rutas a index.html (SPA)
└── vite.config.ts            # Plugins React + Tailwind y alias "@/" -> src/
```

Las carpetas de cada módulo (`modules/calendar`, `modules/tasks`, etc.) se crearán cuando tengan contenido real.

## Sistema de diseño

- **Tokens** (colores, fuentes, radios, sombras) en [src/index.css](src/index.css), dentro de `@theme`. Cada token es variable CSS y clase de Tailwind: `bg-teal`, `text-coral-ink`, `rounded-card`, `shadow-card`.
- **Paleta:** crema `#F6E7DD`, rosa `#FBBCB0`, coral `#F26A6A`, verde azulado `#44979A`, menta `#63B9A7`, salvia `#B4E0B9`. No se modifica.
- **Accesibilidad:** detrás de texto blanco o en texto pequeño se usan los tonos `-dark` / `-ink`, que cumplen contraste AA (≥ 4.5:1).
- **Fuentes:** Fraunces (títulos) y Plus Jakarta Sans (interfaz), empaquetadas con `@fontsource-variable`. Son aproximaciones a la referencia.
- **Componentes:** en `src/components/ui`. Se ven todos juntos en **/diseno** al ejecutar `npm run dev`.
- **Iconos:** [lucide-react](https://lucide.dev/icons).
- Solo modo claro.

### Convenciones

- **Alias `@/`** apunta a `src/`, por ejemplo `import { supabase } from '@/services/supabase'`.
- Cada módulo es independiente y solo expone lo que exporta su `index.ts`.
- Las consultas a Supabase viven en servicios, no dentro de los componentes.
- Si se modifica `supabase/schema.sql`, también hay que actualizar `src/types/database.ts`.
