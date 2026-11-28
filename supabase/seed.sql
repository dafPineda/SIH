-- =============================================================================
-- Datos de prueba (opcional)
-- =============================================================================
-- Ejecutar DESPUÉS de schema.sql. Inserta recetas de ejemplo para verificar que
-- la app puede leer la tabla pública "recipes" sin iniciar sesión.
-- Es idempotente: no duplica recetas con el mismo nombre.
-- =============================================================================

insert into public.recipes (name, description, ingredients, estimated_cost, preparation_time, servings)
select v.name, v.description, v.ingredients::jsonb, v.estimated_cost, v.preparation_time, v.servings
from (values
  (
    'Arroz con huevo',
    'Receta rápida y económica.',
    '[{"name": "Arroz", "quantity": 200, "unit": "g"}, {"name": "Huevo", "quantity": 2, "unit": "pza"}, {"name": "Aceite", "quantity": 1, "unit": "cda"}]',
    35.00, 20, 2
  ),
  (
    'Pasta con jitomate',
    'Pasta corta con salsa natural de jitomate.',
    '[{"name": "Pasta", "quantity": 250, "unit": "g"}, {"name": "Jitomate", "quantity": 3, "unit": "pza"}, {"name": "Ajo", "quantity": 1, "unit": "diente"}]',
    45.00, 25, 3
  ),
  (
    'Quesadillas',
    'Tortillas de maíz con queso.',
    '[{"name": "Tortilla", "quantity": 6, "unit": "pza"}, {"name": "Queso", "quantity": 150, "unit": "g"}]',
    40.00, 10, 2
  )
) as v(name, description, ingredients, estimated_cost, preparation_time, servings)
where not exists (
  select 1 from public.recipes r where r.name = v.name
);
