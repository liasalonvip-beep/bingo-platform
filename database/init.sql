-- Crear base de datos
CREATE DATABASE bingo_db;

-- Usar la base de datos
\c bingo_db;

-- Crear usuario administrador por defecto
INSERT INTO users (id, email, username, password, role, coins, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@bingo.com',
  'admin',
  '$2a$12$LQv3c1yqBwEHxv5hSxuQiOCNmCqAhZepjllxnDobfbaLiof/02PqO', -- admin123
  'ADMIN',
  1000.00,
  true,
  NOW(),
  NOW()
);

-- Crear usuario jugador de prueba
INSERT INTO users (id, email, username, password, role, coins, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'player@bingo.com',
  'player',
  '$2a$12$LQv3c1yqBwEHxv5hSxuQiOCNmCqAhZepjllxnDobfbaLiof/02PqO', -- player123
  'PLAYER',
  500.00,
  true,
  NOW(),
  NOW()
);

-- Crear salas de ejemplo
INSERT INTO rooms (id, name, bingo_type, entry_cost, prize_amount, max_players, is_active, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'Sala Principiantes', 'TRADITIONAL', 5.00, 50.00, 20, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Línea Rápida', 'HORIZONTAL', 10.00, 80.00, 15, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Cuatro Esquinas', 'FOUR_CORNERS', 15.00, 100.00, 12, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Diagonal', 'DIAGONAL', 20.00, 150.00, 10, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Premium', 'TRADITIONAL', 50.00, 400.00, 8, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Marco', 'FRAME', 25.00, 200.00, 15, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Patrón T', 'T_PATTERN', 30.00, 250.00, 12, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Vertical', 'VERTICAL', 12.00, 90.00, 18, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala VIP', 'TRADITIONAL', 100.00, 800.00, 6, true, NOW(), NOW()),
  (gen_random_uuid(), 'Sala Mixta', 'HORIZONTAL', 8.00, 60.00, 20, true, NOW(), NOW());

-- Crear transacciones iniciales para usuarios de prueba
INSERT INTO transactions (id, user_id, type, amount, description, created_at)
SELECT 
  gen_random_uuid(),
  u.id,
  'DEPOSIT',
  CASE WHEN u.role = 'ADMIN' THEN 1000.00 ELSE 500.00 END,
  'Saldo inicial',
  NOW()
FROM users u
WHERE u.email IN ('admin@bingo.com', 'player@bingo.com');