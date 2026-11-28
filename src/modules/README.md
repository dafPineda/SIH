# Módulos

Cada funcionalidad vive en su propia carpeta y se desarrolla de forma independiente.
Las carpetas se crean al empezar cada módulo (por ahora no hay ninguno implementado).

Módulos previstos: `calendar/`, `reminders/`, `tasks/`, `budget/`, `recommendations/`.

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
