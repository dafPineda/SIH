# Hestia

> El nombre está en `APP_NAME` ([src/config/app.ts](src/config/app.ts)) y en el `<title>` de [index.html](index.html). El logo está en [src/assets/hestia-logo.png](src/assets/hestia-logo.png) y el ícono de la pestaña en [public/favicon.png](public/favicon.png).

Proyecto para el **Super Intelligence Hackathon (SIH)**.

## Descripción provisional

App web personal de organización. Agrupará, en módulos independientes, la agenda (eventos y recordatorios), una lista de pendientes, un presupuesto semanal con registro de gastos y recomendaciones de SI (super inteligencia), por ejemplo recetas según ese presupuesto.

**Estado actual:** base técnica, sistema de diseño, **Módulo 1: Calendario y recordatorios** (`/calendario`), **Módulo 2: Tareas** (`/tareas`), **Módulo 3: Presupuesto semanal** (`/presupuesto`), **Módulo 4: SI Recomendadora** (`/recomendaciones`), **Módulo 5: Dashboard** (`/`), **Lista de compras** (`/compras`), **Menú semanal** (`/menu`) y **Contactos** (`/contactos`). El resto de los módulos está pendiente.

> La app requiere cuenta: inicio de sesión en `/login` y registro en `/registro`. En desarrollo hay un botón opcional para entrar con un usuario de prueba (ver [SUPABASE_SETUP.md](SUPABASE_SETUP.md#usuario-de-prueba-opcional-solo-desarrollo)).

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

## Despliegue en Vercel

El proyecto ya está listo para Vercel: es una app estática de Vite y [vercel.json](vercel.json) redirige todas las rutas a `index.html`, así que `/calendario`, `/tareas`, etc. funcionan al abrirlas directamente o al recargar.

### Antes de desplegar

1. En Supabase deben estar ejecutados `schema.sql`, `meal_plans.sql`, `meal_plans_custom.sql`, `seed_recipes.sql`, `shopping_items.sql` y `contacts.sql` (ver [SUPABASE_SETUP.md](SUPABASE_SETUP.md)).
2. `npm run build` debe terminar sin errores en local.
3. El código debe estar en GitHub (la rama que quieran publicar).

### Pasos

1. Entra a <https://vercel.com/new> e importa el repositorio de GitHub.
2. Vercel detecta **Vite** automáticamente. Verifica:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. En **Environment Variables** agrega (para *Production* y *Preview*):

   | Variable | Valor |
   |---|---|
   | `VITE_SUPABASE_URL` | Project URL de Supabase (`https://xxxx.supabase.co`) |
   | `VITE_SUPABASE_ANON_KEY` | Publishable key (`sb_publishable_...`) o anon key heredada |

4. Pulsa **Deploy**.

### Importante

- **No** agregues `VITE_DEV_USER_EMAIL` / `VITE_DEV_USER_PASSWORD` ni ninguna *secret* / `service_role` key. Las variables `VITE_` quedan dentro del JavaScript público.
- Las variables `VITE_` se insertan al **compilar**: si cambias una en Vercel, vuelve a desplegar (**Deployments → ⋯ → Redeploy**).
- Vercel publica como *Production* la rama configurada en **Settings → Git → Production Branch** (por defecto `main`). Las demás ramas (p. ej. `kyra`) generan despliegues de *Preview* con su propia URL.
- Vercel usa Node 22 por defecto, compatible con Vite 8 (requiere Node 20.19+).
- **Cuentas de usuario:** la app tiene inicio de sesión, registro y cierre de sesión. Antes de publicar, en Supabase → **Authentication → URL Configuration** pon la URL de Vercel como **Site URL** y agrégala en **Redirect URLs** (`https://TU-APP.vercel.app/**`); de lo contrario, el enlace del correo de confirmación no regresa a la app. Revisa también el envío de correos (ver [SUPABASE_SETUP.md](SUPABASE_SETUP.md#autenticación-urls-y-correos-de-confirmación)).
