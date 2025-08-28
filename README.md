# Potolkuem API

API для системы управления блогами Потолкуем. Построено на NestJS с использованием PostgreSQL и Prisma ORM.

## Функциональность

- ✅ Health эндпоинт
- ✅ CRUD операции для статей
- ✅ Поддержка SEO-полей
- ✅ Swagger документация
- ⏳ JWT аутентификация (планируется)
- ⏳ Управление пользователями (планируется)
- ⏳ Управление заявками (планируется)

## Архитектура

Проект использует архитектуру по образцу `alumi_time_machine_api`:
- Модульная структура NestJS
- Repository pattern
- DTO для валидации
- Swagger документация
- Prisma ORM

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка базы данных

Создайте `.env` файл на основе `.env.example`:

```bash
cp .env.example .env
```

Запустите PostgreSQL через Docker Compose:

```bash
docker-compose up -d
```

### 3. Настройка Prisma

Создайте и примените миграции:

```bash
npx prisma generate
npx prisma db push
```

### 4. Запуск приложения

```bash
# Development mode
npm run start:dev

# Production mode
npm run start:prod
```

Приложение будет доступно по адресу: `http://localhost:3000`

Swagger документация: `http://localhost:3000/api`

## Доступные эндпоинты

### Health Check
- `GET /health` - проверка работоспособности сервиса

### Статьи
- `GET /articles` - получить все статьи
- `GET /articles/:id` - получить статью по ID
- `GET /articles/slug/:slug` - получить статью по slug
- `POST /articles` - создать новую статью

## Структура проекта

```
src/
├── articles/           # Модуль статей
│   ├── dto/           # Data Transfer Objects
│   ├── repositories/  # Репозитории для работы с БД
│   └── responses/     # Response типы для Swagger
├── config/            # Конфигурация приложения
├── prisma/            # Prisma сервис и модуль
├── app.controller.ts  # Главный контроллер
├── app.module.ts      # Главный модуль
└── main.ts           # Точка входа

prisma/
└── schema.prisma     # Схема базы данных
```

## Модель данных

### User (Пользователи)
- Админы и редакторы системы
- Роли: ADMIN, EDITOR
- Аутентификация через JWT

### Article (Статьи)
- Поддержка HTML контента
- SEO поля (meta title, description, keywords)
- Статусы: DRAFT, PUBLISHED, ARCHIVED
- Привязка к автору и категории

### Category (Категории)
- Организация статей по темам
- Уникальные slug для ЧПУ

### ContactForm (Заявки)
- Прием заявок с сайта
- Статусы обработки
- Возможность комментирования

## Скрипты

```bash
# Разработка
npm run start:dev      # Запуск с hot reload
npm run start:debug    # Запуск с отладчиком

# Сборка и продакшн
npm run build          # Сборка проекта
npm run start:prod     # Запуск продакшн версии

# Тестирование
npm run test           # Юнит тесты
npm run test:e2e       # E2E тесты
npm run test:cov       # Тесты с покрытием

# Prisma
npm run prisma:generate  # Генерация клиента
npm run prisma:push      # Синхронизация схемы с БД
npm run prisma:migrate   # Создание миграций

# Качество кода
npm run lint           # ESLint
npm run format         # Prettier
```

## Docker Compose

Проект включает настроенный `docker-compose.yaml` с:
- PostgreSQL для разработки (порт 5432)
- PostgreSQL для тестов (порт 5433)

## TODO

- [ ] Добавить JWT аутентификацию
- [ ] Создать модуль пользователей
- [ ] Добавить модуль категорий
- [ ] Создать модуль заявок
- [ ] Добавить загрузку изображений
- [ ] Настроить E2E тесты
- [ ] Добавить Docker контейнер для API

## Лицензия

Приватный проект