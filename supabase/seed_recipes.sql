-- =============================================================================
-- Recetas de ejemplo para la SI Recomendadora
-- =============================================================================
-- Ejecutar DESPUÉS de schema.sql (puede ir antes o después de seed.sql).
-- Idempotente: no duplica recetas con el mismo nombre.
--
-- IMPORTANTE: estimated_cost es una ESTIMACIÓN aproximada en MXN del costo
-- total de la receta (para `servings` porciones). NO son precios reales de
-- ningún supermercado; sirven solo para comparar opciones.
-- preparation_time está en minutos.
-- =============================================================================

insert into public.recipes (name, description, ingredients, estimated_cost, preparation_time, servings)
select v.name, v.description, v.ingredients::jsonb, v.estimated_cost, v.preparation_time, v.servings
from (values
  -- ---------------- Rápidas (20 min o menos) ----------------
  ('Huevos a la mexicana', 'Huevo revuelto con jitomate, cebolla y chile.',
   '[{"name":"Huevo","quantity":8,"unit":"pza"},{"name":"Jitomate","quantity":2,"unit":"pza"},{"name":"Cebolla","quantity":0.5,"unit":"pza"},{"name":"Chile serrano","quantity":2,"unit":"pza"},{"name":"Tortilla","quantity":12,"unit":"pza"}]',
   75.00, 15, 4),
  ('Molletes', 'Bolillo con frijoles refritos, queso gratinado y pico de gallo.',
   '[{"name":"Bolillo","quantity":4,"unit":"pza"},{"name":"Frijoles refritos","quantity":400,"unit":"g"},{"name":"Queso","quantity":200,"unit":"g"},{"name":"Jitomate","quantity":2,"unit":"pza"},{"name":"Cebolla","quantity":0.5,"unit":"pza"}]',
   80.00, 15, 4),
  ('Sincronizadas', 'Tortillas de harina con jamón y queso.',
   '[{"name":"Tortilla de harina","quantity":8,"unit":"pza"},{"name":"Jamón","quantity":200,"unit":"g"},{"name":"Queso","quantity":200,"unit":"g"}]',
   90.00, 10, 4),
  ('Chilaquiles verdes', 'Totopos en salsa verde con crema y queso.',
   '[{"name":"Tortilla","quantity":16,"unit":"pza"},{"name":"Tomate verde","quantity":500,"unit":"g"},{"name":"Chile serrano","quantity":2,"unit":"pza"},{"name":"Crema","quantity":200,"unit":"ml"},{"name":"Queso","quantity":100,"unit":"g"},{"name":"Cebolla","quantity":0.5,"unit":"pza"}]',
   85.00, 20, 4),
  ('Tostadas de frijol', 'Tostadas con frijoles, lechuga, crema y queso.',
   '[{"name":"Tostadas","quantity":12,"unit":"pza"},{"name":"Frijoles refritos","quantity":400,"unit":"g"},{"name":"Lechuga","quantity":0.5,"unit":"pza"},{"name":"Crema","quantity":100,"unit":"ml"},{"name":"Queso","quantity":100,"unit":"g"}]',
   65.00, 15, 4),
  ('Pasta con atún', 'Pasta corta con atún, mayonesa y verduras.',
   '[{"name":"Pasta","quantity":400,"unit":"g"},{"name":"Atún en lata","quantity":2,"unit":"pza"},{"name":"Mayonesa","quantity":100,"unit":"g"},{"name":"Elote en lata","quantity":1,"unit":"pza"}]',
   95.00, 20, 4),
  ('Ensalada de atún', 'Atún con verduras picadas, servido en tostadas o galletas.',
   '[{"name":"Atún en lata","quantity":3,"unit":"pza"},{"name":"Jitomate","quantity":2,"unit":"pza"},{"name":"Cebolla","quantity":0.5,"unit":"pza"},{"name":"Limón","quantity":2,"unit":"pza"},{"name":"Tostadas","quantity":12,"unit":"pza"}]',
   100.00, 15, 4),
  ('Sopa de fideo', 'Fideo en caldo de jitomate.',
   '[{"name":"Fideo","quantity":200,"unit":"g"},{"name":"Jitomate","quantity":3,"unit":"pza"},{"name":"Cebolla","quantity":0.5,"unit":"pza"},{"name":"Consomé de pollo","quantity":1,"unit":"cda"}]',
   40.00, 20, 4),
  ('Avena con plátano', 'Avena cocida con leche, plátano y canela.',
   '[{"name":"Avena","quantity":200,"unit":"g"},{"name":"Leche","quantity":1,"unit":"l"},{"name":"Plátano","quantity":2,"unit":"pza"}]',
   45.00, 10, 4),

  -- ---------------- Intermedias ----------------
  ('Enfrijoladas', 'Tortillas bañadas en salsa de frijol con queso y crema.',
   '[{"name":"Tortilla","quantity":12,"unit":"pza"},{"name":"Frijoles cocidos","quantity":500,"unit":"g"},{"name":"Queso","quantity":150,"unit":"g"},{"name":"Crema","quantity":100,"unit":"ml"}]',
   75.00, 25, 4),
  ('Calabacitas a la mexicana', 'Calabacitas guisadas con elote, jitomate y queso.',
   '[{"name":"Calabacita","quantity":4,"unit":"pza"},{"name":"Elote en lata","quantity":1,"unit":"pza"},{"name":"Jitomate","quantity":2,"unit":"pza"},{"name":"Queso","quantity":150,"unit":"g"},{"name":"Tortilla","quantity":12,"unit":"pza"}]',
   70.00, 25, 4),
  ('Tacos de papa', 'Tacos dorados de papa con salsa y lechuga.',
   '[{"name":"Papa","quantity":1,"unit":"kg"},{"name":"Tortilla","quantity":16,"unit":"pza"},{"name":"Lechuga","quantity":0.5,"unit":"pza"},{"name":"Crema","quantity":100,"unit":"ml"},{"name":"Aceite","quantity":200,"unit":"ml"}]',
   70.00, 35, 4),
  ('Tortitas de papa', 'Tortitas de papa con queso en caldillo de jitomate.',
   '[{"name":"Papa","quantity":1,"unit":"kg"},{"name":"Huevo","quantity":2,"unit":"pza"},{"name":"Queso","quantity":100,"unit":"g"},{"name":"Jitomate","quantity":3,"unit":"pza"}]',
   65.00, 35, 4),
  ('Pollo con verduras', 'Pechuga de pollo salteada con verduras mixtas.',
   '[{"name":"Pechuga de pollo","quantity":600,"unit":"g"},{"name":"Verduras mixtas congeladas","quantity":500,"unit":"g"},{"name":"Arroz","quantity":250,"unit":"g"}]',
   150.00, 40, 4),

  -- ---------------- Para preparar con anticipación (rinden mucho) ----------------
  ('Frijoles de la olla', 'Frijoles cocidos con cebolla y epazote. Se conservan varios días.',
   '[{"name":"Frijol","quantity":1,"unit":"kg"},{"name":"Cebolla","quantity":1,"unit":"pza"},{"name":"Epazote","quantity":1,"unit":"manojo"}]',
   70.00, 120, 10),
  ('Tinga de pollo', 'Pollo deshebrado en salsa de jitomate y chipotle. Ideal para tostadas.',
   '[{"name":"Pechuga de pollo","quantity":1,"unit":"kg"},{"name":"Jitomate","quantity":5,"unit":"pza"},{"name":"Cebolla","quantity":2,"unit":"pza"},{"name":"Chile chipotle","quantity":1,"unit":"lata"},{"name":"Tostadas","quantity":24,"unit":"pza"}]',
   190.00, 45, 8),
  ('Picadillo', 'Carne molida con papa y zanahoria.',
   '[{"name":"Carne molida","quantity":800,"unit":"g"},{"name":"Papa","quantity":3,"unit":"pza"},{"name":"Zanahoria","quantity":3,"unit":"pza"},{"name":"Jitomate","quantity":3,"unit":"pza"},{"name":"Arroz","quantity":400,"unit":"g"}]',
   185.00, 40, 8),
  ('Caldo de pollo con verduras', 'Caldo con pollo, zanahoria, calabacita y papa.',
   '[{"name":"Pollo en piezas","quantity":1.2,"unit":"kg"},{"name":"Zanahoria","quantity":3,"unit":"pza"},{"name":"Calabacita","quantity":3,"unit":"pza"},{"name":"Papa","quantity":3,"unit":"pza"},{"name":"Arroz","quantity":250,"unit":"g"}]',
   165.00, 60, 8),
  ('Lentejas guisadas', 'Lentejas con jitomate, zanahoria y plátano macho.',
   '[{"name":"Lenteja","quantity":500,"unit":"g"},{"name":"Jitomate","quantity":3,"unit":"pza"},{"name":"Zanahoria","quantity":2,"unit":"pza"},{"name":"Plátano macho","quantity":1,"unit":"pza"}]',
   75.00, 50, 8),
  ('Arroz rojo', 'Arroz a la mexicana con jitomate y chícharos. Acompañamiento para varios días.',
   '[{"name":"Arroz","quantity":500,"unit":"g"},{"name":"Jitomate","quantity":2,"unit":"pza"},{"name":"Chícharos","quantity":150,"unit":"g"},{"name":"Zanahoria","quantity":1,"unit":"pza"}]',
   50.00, 35, 8),
  ('Albóndigas en chipotle', 'Albóndigas de res en salsa de jitomate y chipotle.',
   '[{"name":"Carne molida","quantity":1,"unit":"kg"},{"name":"Huevo","quantity":1,"unit":"pza"},{"name":"Arroz","quantity":100,"unit":"g"},{"name":"Jitomate","quantity":5,"unit":"pza"},{"name":"Chile chipotle","quantity":1,"unit":"lata"}]',
   210.00, 60, 8)
) as v(name, description, ingredients, estimated_cost, preparation_time, servings)
where not exists (
  select 1 from public.recipes r where r.name = v.name
);
