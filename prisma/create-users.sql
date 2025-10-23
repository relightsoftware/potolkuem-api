-- Скрипт для создания администратора и редактора в базе данных
-- Запустите этот скрипт непосредственно в PostgreSQL

-- 1. Создание администратора
-- Пароль: admin123 (хэш bcrypt)
INSERT INTO users (id, email, password, name, role, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@potolkuem.ru',
  '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', -- admin123
  'Главный администратор',
  'ADMIN',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- 2. Создание редактора
-- Пароль: editor2024!Secure (хэш bcrypt)
INSERT INTO users (id, email, password, name, role, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'editor@potolkuem.ru',
  '$2b$10$EixZapxQGU936.DoN5TKTOyA7pJXVT/OWqG8dQCxD0l4mQ1kKWXYe', -- editor2024!Secure
  'Редактор контента',
  'EDITOR',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Проверка созданных пользователей
SELECT id, email, name, role, is_active, created_at FROM users WHERE email IN ('admin@potolkuem.ru', 'editor@potolkuem.ru');

