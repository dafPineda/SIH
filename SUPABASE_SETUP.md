# Configuración de Supabase

Guía paso a paso para conectar este proyecto (React + Vite) a Supabase.
Tiempo estimado: 10–15 minutos.

---

## 1. Crear un proyecto en Supabase

1. Entra a <https://supabase.com/dashboard> e inicia sesión (puedes usar GitHub).
2. Si no tienes una organización, crea una (el plan **Free** es suficiente).
3. Pulsa **New project** y completa:
   - **Name**: el que quieras (p. ej. `sih-hackathon`).
   - **Database Password**: genera una y **guárdala en un gestor de contraseñas**. No va en el `.env` del frontend.
   - **Region**: la más cercana al equipo y a los usuarios.
4. Pulsa **Create new project** y espera 1–2 minutos a que termine de aprovisionarse.

> Recomendación para el equipo: un integrante crea el proyecto e invita a los demás desde
> **Organization → Team**, en lugar de que cada quien cree el suyo.

---

## 2. Obtener la Project URL y la Publishable Key

La forma más rápida: pulsa el botón **Connect** de la parte superior del dashboard. Muestra la URL y la clave listas para copiar.

O bien, manualmente:

| Dato | Dónde está | Formato |
|---|---|---|
| **Project URL** | **Project Settings → Data API** (o en **Connect**) | `https://abcdefghijkl.supabase.co` |
| **Publishable key** (recomendada) | **Project Settings → API Keys** | `sb_publishable_...` |
| **anon key** (heredada) | **Project Settings → API Keys → Legacy API Keys** | JWT largo `eyJhbGci...` |

Cualquiera de las dos claves públicas (publishable o anon) funciona en `VITE_SUPABASE_ANON_KEY`.
Usa la **publishable** si tu proyecto la tiene; la **anon** es el equivalente antiguo.

> ⚠️ En esa misma pantalla verás las **Secret keys** (`sb_secret_...`) y la **service_role** heredada.
> **No las copies en este proyecto.** Ver la [sección 10](#10-claves-que-nunca-deben-compartirse).

---

## 3. Abrir el SQL Editor

En el menú lateral del dashboard, entra a **SQL Editor** y pulsa **New query** (o el botón **+**).

---

## 4. Ejecutar `schema.sql`

1. Abre [supabase/schema.sql](supabase/schema.sql) en el editor de código y copia **todo** su contenido.
2. Pégalo en la consulta nueva del SQL Editor.
3. Pulsa **Run** (o `Ctrl/Cmd + Enter`).
4. Debe aparecer `Success. No rows returned`.

Si el SQL Editor muestra una advertencia sobre operaciones destructivas (por los `DROP POLICY IF EXISTS` / `DROP TRIGGER IF EXISTS`), confírmala: solo recrean políticas y triggers, **no borran tablas ni datos**.

El script es **idempotente**: puedes volver a ejecutarlo sin duplicar nada.
Pero `CREATE TABLE IF NOT EXISTS` **no modifica** tablas existentes: si después cambias una columna en el archivo, hará falta un `ALTER TABLE`.

**Opcional (recomendado):** repite el proceso con [supabase/seed.sql](supabase/seed.sql), que inserta 3 recetas de prueba.
La página inicial de la app las cuenta para confirmar que la conexión funciona.

**Para la SI Recomendadora (Módulo 4)** ejecuta además, en este orden:

1. [supabase/meal_plans.sql](supabase/meal_plans.sql): crea la tabla `meal_plans` (plan semanal de comidas) con RLS.
2. [supabase/seed_recipes.sql](supabase/seed_recipes.sql): agrega 21 recetas de ejemplo. Sus costos son **estimaciones**, no precios reales.

Ambos son idempotentes: no duplican nada si se ejecutan dos veces.

**Para el Menú semanal** ejecuta también [supabase/meal_plans_custom.sql](supabase/meal_plans_custom.sql) (después de `meal_plans.sql`): permite platillos propios con su tiempo. No borra datos.

**Para los Contactos** ejecuta también [supabase/contacts.sql](supabase/contacts.sql): crea la tabla `contacts` con RLS.

**Para la Lista de compras** ejecuta también [supabase/shopping_items.sql](supabase/shopping_items.sql): crea la tabla `shopping_items` con RLS.

### Qué crea el script

| Tabla | Contenido | Acceso |
|---|---|---|
| `profiles` | Nombre del usuario (1:1 con `auth.users`) | Privado (solo el dueño) |
| `events` | Eventos de calendario | Privado |
| `reminders` | Recordatorios; `repeat_days` = días ISO `{1..7}` (1 = lunes) | Privado |
| `tasks` | Pendientes | Privado |
| `budgets` | Presupuesto semanal (uno por usuario y semana) | Privado |
| `expenses` | Gastos ligados a un presupuesto | Privado |
| `recipes` | Catálogo de recetas | **Lectura pública**, sin escritura desde la app |
| `meal_plans` | Plan semanal de comidas (desde `meal_plans.sql`) | Privado |
| `shopping_items` | Lista de compras (desde `shopping_items.sql`) | Privado |
| `contacts` | Contactos importantes (desde `contacts.sql`) | Privado |

También crea un **trigger** (`on_auth_user_created`) que genera automáticamente la fila en `profiles` cada vez que alguien se registra.

---

## 5. Configurar las variables de entorno

En la raíz del proyecto:

```bash
cp .env.example .env
```

Edita `.env` con tus valores:

```env
VITE_SUPABASE_URL=https://abcdefghijkl.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxx
```

- Sin comillas y sin espacios alrededor del `=`.
- **Reinicia `npm run dev`** después de cambiar el `.env`: Vite solo lo lee al arrancar.
- `.env` ya está en `.gitignore`. Solo `.env.example` (sin valores reales) se sube a GitHub.
- Para Vercel, más adelante: **Project → Settings → Environment Variables**, con los mismos dos nombres.

### Usuario de prueba (opcional, solo desarrollo)

La app tiene inicio de sesión (`/login`) y registro (`/registro`). Para no escribir credenciales en cada prueba,
con `npm run dev` la pantalla de login muestra el botón **Entrar con usuario de prueba**:

1. Dashboard → **Authentication → Users → Add user → Create new user**.
2. Escribe un correo y una contraseña **solo para pruebas** (no reutilices una contraseña real) y marca **Auto Confirm User**.
3. Agrégalos al `.env`:

   ```env
   VITE_DEV_USER_EMAIL=prueba@example.com
   VITE_DEV_USER_PASSWORD=una-contraseña-de-prueba
   ```

4. Reinicia `npm run dev`.

- Estas dos variables **solo se usan en desarrollo**: el build de producción (`npm run build`) no las incluye. No las configures en Vercel.
- Todo el equipo puede usar el mismo usuario de prueba; en ese caso todos verán los mismos datos.
- Si no defines estas variables, el botón no aparece y se entra con una cuenta normal.

### Autenticación: URLs y correos de confirmación

Al crear una cuenta, Supabase envía un correo de confirmación (opción **Confirm email**, activa por defecto).
El enlace del correo regresa a la app y la sesión se inicia sola.

1. **Authentication → URL Configuration**:
   - **Site URL:** la URL principal de la app (en local `http://localhost:5173`; al publicar, la de Vercel).
   - **Redirect URLs:** agrega `http://localhost:5173/**` y, al publicar, `https://TU-APP.vercel.app/**`.
     Si falta, el enlace de confirmación lleva a la Site URL en vez de a la app.
2. **Correos:** el servidor de correo incluido en Supabase tiene un límite bajo de envíos por hora y, según la
   configuración de tu proyecto, puede entregar solo a direcciones del equipo. Para usuarios reales configura un
   SMTP propio en **Authentication → Emails → SMTP Settings** (p. ej. Resend, Brevo o SendGrid).
3. Para una **demo** sin correo, puedes desactivar **Authentication → Sign In / Providers → Email → Confirm email**:
   las cuentas nuevas entran de inmediato (la app ya contempla ambos casos).

---

## 6. Cómo se conecta React con Supabase

Ya está hecho; esto explica cómo funciona.

- [src/services/supabase/client.ts](src/services/supabase/client.ts) crea **un único cliente** con `createClient<Database>(url, key)`.
  Si faltan variables, no rompe la app: la página inicial muestra cuáles faltan.
- [src/types/database.ts](src/types/database.ts) describe las tablas en TypeScript, así que el editor autocompleta columnas y marca errores:

  ```ts
  import { supabase } from '@/services/supabase'

  const { data } = await supabase.from('tasks').select('id, title, is_completed')
  //      ^? { id: string; title: string; is_completed: boolean }[] | null
  ```

- [src/services/supabase/errors.ts](src/services/supabase/errors.ts) trae `unwrap()`, que convierte `{ data, error }` en un valor o en un `ServiceError`:

  ```ts
  import { supabase, unwrap } from '@/services/supabase'

  export async function listTasks() {
    return unwrap(await supabase.from('tasks').select('*').order('created_at'))
  }
  ```

Cada módulo futuro tendrá su propio `services.ts` siguiendo ese patrón (ver [src/modules/README.md](src/modules/README.md)).

---

## 7. Verificar que la conexión funciona

```bash
npm run dev
```

Abre <http://localhost:5173/estado> (o el enlace **Estado de conexión** de la barra lateral, sección *Desarrollo*). La tarjeta **Supabase** muestra uno de estos resultados:

| Resultado | Significado | Qué hacer |
|---|---|---|
| 🟢 **Conectado correctamente** · `recipes: 3 registro(s)` | Todo bien | Nada |
| 🟢 Conectado · `recipes: 0 registro(s)` | Conexión OK, falta el seed | Ejecuta `seed.sql` (opcional) |
| 🟡 **Faltan variables de entorno** | No existe `.env` o le falta un valor | Paso 5 y reinicia `npm run dev` |
| 🔴 La tabla "recipes" no existe | No se ejecutó el esquema | Paso 4 |
| 🔴 Invalid API key / Failed to fetch | URL o clave incorrectas | Revisa el `.env` (paso 2) |

---

## 8. Comprobar que las tablas se crearon

**Desde el dashboard:**

- **Table Editor**: deben aparecer las 7 tablas en el esquema `public`.
- **Authentication → Policies**: cada tabla debe mostrar **RLS enabled** y sus políticas.
- **Database → Triggers** (esquema `auth`): debe aparecer `on_auth_user_created`.

**Desde el SQL Editor**, ejecuta:

```sql
-- Tablas y si tienen RLS activo (todas deben dar rowsecurity = true)
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;

-- Políticas creadas
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, cmd;
```

---

## 9. Cómo funcionan las políticas RLS

**Row Level Security** hace que Postgres filtre las filas **en la base de datos**, según quién hace la consulta.
Por eso la clave pública puede estar en el navegador: aunque alguien la copie, solo verá lo que las políticas permitan.

- Cada petición desde la app lleva el token del usuario (si inició sesión). En SQL, `auth.uid()` devuelve su id.
- Rol `anon` = visitante sin sesión. Rol `authenticated` = usuario con sesión.
- **Con RLS activo y sin políticas, la tabla no devuelve nada.** Cada política abre un acceso concreto.

Políticas de este proyecto:

| Tabla | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | `id = auth.uid()` | `id = auth.uid()` | `id = auth.uid()` | `id = auth.uid()` |
| `events`, `reminders`, `tasks`, `budgets` | `user_id = auth.uid()` | ídem | ídem | ídem |
| `expenses` | `user_id = auth.uid()` | ídem **y** el `budget_id` debe ser de un presupuesto propio | ídem | `user_id = auth.uid()` |
| `recipes` | todos (`anon` y `authenticated`) | nadie | nadie | nadie |
| `meal_plans`, `shopping_items`, `contacts` | `user_id = auth.uid()` | ídem | ídem | ídem |

En la práctica:

- Un `select * from tasks` **sin filtro** devuelve solo las tareas del usuario actual, nunca las de otro.
- Un visitante sin sesión recibe `permission denied` en las tablas privadas.
- Insertar con un `user_id` ajeno falla con `new row violates row-level security policy`.
- Un `update` o `delete` sobre filas ajenas no da error, pero afecta **0 filas**.
- Las recetas se cargan desde el **SQL Editor** o el **Table Editor** (el dashboard ignora RLS).

> El SQL Editor y el Table Editor del dashboard **ignoran RLS** (entran como administrador).
> Para probar RLS de verdad, prueba desde la app con un usuario real.

---

## 10. Claves que nunca deben compartirse

| Clave | ¿En el frontend / `.env` de Vite? | ¿En GitHub? |
|---|---|---|
| Project URL | ✅ Sí | ✅ Puede ser pública |
| **Publishable key** / **anon key** | ✅ Sí (está pensada para eso) | ⚠️ Mejor no; vive en `.env` y en Vercel |
| **Secret key** (`sb_secret_...`) / **service_role** | ❌ **Nunca** | ❌ **Nunca** |
| **Database password** / connection string | ❌ **Nunca** | ❌ **Nunca** |
| JWT secret | ❌ **Nunca** | ❌ **Nunca** |

- La **secret/service_role** **ignora RLS**: quien la tenga puede leer y borrar toda la base de datos.
- Todo lo que tenga prefijo `VITE_` termina dentro del JavaScript que descarga el navegador. Nunca pongas una clave secreta con ese prefijo.
- Si una clave secreta se filtra (commit, captura de pantalla, chat), **rótala de inmediato** en **Project Settings → API Keys** y borra el commit del historial.
- Antes de cada commit, revisa con `git status` que `.env` **no** aparezca.

---

## Anexo: probar inserción y consulta desde React

Las tablas privadas requieren sesión. Como todavía no hay pantalla de login, crea un usuario de prueba desde el dashboard:

1. **Authentication → Users → Add user → Create new user**.
2. Escribe un correo y contraseña de prueba y marca **Auto Confirm User**.

Después crea **temporalmente** este componente (p. ej. `src/pages/SupabaseTest.tsx`) y regístralo como ruta en `App.tsx` (`<Route path="prueba" element={<SupabaseTest />} />`); ábrelo en `/prueba`.
**Bórralo al terminar** y no lo subas a GitHub con credenciales escritas.

```tsx
import { useState } from 'react'
import { supabase, unwrap } from '@/services/supabase'

export function SupabaseTest() {
  const [log, setLog] = useState<string[]>([])
  const print = (line: string) => setLog((prev) => [...prev, line])

  async function run() {
    setLog([])
    try {
      // 1. Lectura pública (no requiere sesión)
      const recipes = unwrap(await supabase.from('recipes').select('name, estimated_cost').limit(3))
      print(`Recetas: ${recipes.map((r) => r.name).join(', ') || '(ninguna)'}`)

      // 2. Iniciar sesión con el usuario de prueba creado en el dashboard
      const { data: auth, error: authError } = await supabase.auth.signInWithPassword({
        email: 'prueba@example.com', // <- tu usuario de prueba
        password: 'cambia-esto', //      <- su contraseña
      })
      if (authError) throw authError
      const userId = auth.user.id
      print(`Sesión iniciada: ${auth.user.email}`)

      // 3. Insertar una tarea propia (RLS exige user_id = usuario actual)
      const task = unwrap(
        await supabase
          .from('tasks')
          .insert({ user_id: userId, title: 'Tarea de prueba' })
          .select()
          .single(),
      )
      print(`Insertada: ${task.title} (${task.id})`)

      // 4. Consultar: sin filtro, RLS devuelve solo las tareas de este usuario
      const tasks = unwrap(await supabase.from('tasks').select('id, title, is_completed'))
      print(`Mis tareas: ${tasks.length}`)

      // 5. Limpiar el dato de prueba y cerrar sesión
      unwrap(await supabase.from('tasks').delete().eq('id', task.id).select())
      print('Tarea de prueba eliminada')
      await supabase.auth.signOut()
      print('Sesión cerrada ✅')
    } catch (err) {
      print(`❌ ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  return (
    <div className="space-y-4">
      <button onClick={run} className="rounded-lg bg-slate-900 px-4 py-2 text-white">
        Ejecutar prueba
      </button>
      <pre className="rounded-lg bg-slate-100 p-4 text-sm">{log.join('\n')}</pre>
    </div>
  )
}
```

**Prueba de que RLS protege los datos** (añádela al final de `run()`, ya sin sesión):

```ts
// Sin sesión, las tablas privadas rechazan la consulta (o devuelven 0 filas)
const { data, error } = await supabase.from('tasks').select('*')
print(error ? `Sin sesión: bloqueado (${error.message})` : `Sin sesión: ${data.length} filas`)
```

Resultado esperado:

```
Recetas: Arroz con huevo, Pasta con jitomate, Quesadillas
Sesión iniciada: prueba@example.com
Insertada: Tarea de prueba (…uuid…)
Mis tareas: 1
Tarea de prueba eliminada
Sesión cerrada ✅
Sin sesión: bloqueado (permission denied for table tasks)
```

Si en el paso 3 ves `new row violates row-level security policy`, el `user_id` no coincide con el usuario de la sesión.
Si en el paso 2 ves `Email not confirmed`, marca **Auto Confirm User** al crear el usuario, o confírmalo desde el dashboard.
