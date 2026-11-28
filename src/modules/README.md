# Módulos

Cada funcionalidad vive en su propia carpeta y se desarrolla de forma independiente.
Las carpetas se crean al empezar cada módulo.

| Módulo | Estado | Ruta |
|---|---|---|
| `calendar/` — calendario semanal y recordatorios recurrentes | ✅ Implementado | `/calendario` |
| `tasks/` — lista de tareas con categorías y fecha límite | ✅ Implementado | `/tareas` |
| `budget/` — presupuesto semanal en MXN y gastos | ✅ Implementado | `/presupuesto` |
| `shopping/` — lista de compras para el próximo mandado | ✅ Implementado | `/compras` |
| `menu/` — menú semanal (desayuno, comida y cena con tiempo de preparación) | ✅ Implementado | `/menu` |
| `contacts/` — contactos importantes (nombre, teléfono, relación y correo) | ✅ Implementado | `/contactos` |
| `dashboard/` — vista general que integra los demás módulos | ✅ Implementado | `/` |
| `recommendations/` — SI Recomendadora (reglas): comidas, organización semanal, lista de compras | ✅ Implementado | `/recomendaciones` |

## Estructura sugerida de un módulo

```
modules/tasks/
  components/      # Componentes exclusivos del módulo
  hooks/           # Hooks del módulo (useTasks, ...)
  services.ts      # Consultas a Supabase de este módulo
  types.ts         # Tipos propios (los de tablas vienen de @/types/database)
  index.ts         # Lo que el módulo expone al resto de la app
```

## Reglas

- Un módulo **no importa archivos internos de otro módulo**; solo lo que exporte su `index.ts`.
- Lo compartido va fuera de `modules/`: `components/`, `hooks/`, `utils/`, `services/`.
- Las consultas usan el cliente de `@/services/supabase` y los tipos de `@/types/database`.
