# FoodLink — QR Menu & Restaurant Management Platform

SaaS-платформа для ресторанов: QR-меню, отзывы, вызов официанта, управление персоналом.

## Технологии

- **Next.js 16** (App Router)
- **TypeScript**
- **TailwindCSS v4 + Shadcn UI**
- **Supabase** (Auth, Database, Storage, Realtime)
- **PostgreSQL** (через Supabase)
- **Telegram Bot API** (уведомления)
- **Zod** (валидация)
- **PWA** (Progressive Web App)

## Быстрый старт

### 1. Установка

```bash
npm install
```

### 2. Настройка окружения

Скопируйте `.env.example` в `.env.local` и заполните переменные:

```bash
cp .env.example .env.local
```

### 3. Настройка Supabase

1. Создайте проект на [supabase.com](https://supabase.com)
2. Выполните SQL миграцию из `supabase/migrations/001_initial_schema.sql` в SQL Editor
3. Скопируйте `URL` и `anon key` в `.env.local`

### 4. Запуск

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000)

## Структура проекта

```
src/
├── app/
│   ├── (auth)/          # Авторизация (login, register)
│   ├── actions/         # Server Actions (CRUD)
│   ├── admin/           # Super Admin панель
│   ├── api/             # API routes
│   ├── dashboard/       # Панель ресторана
│   ├── r/[slug]/b/[slug]/t/[code]/  # Публичное меню
│   └── staff/check-in/  # Check-in персонала
├── components/
│   ├── cards/           # Карточки (Restaurant, Branch, Menu, etc.)
│   ├── layout/          # Sidebar, навигация
│   ├── shared/          # Общие компоненты
│   └── ui/              # Shadcn UI компоненты
├── lib/
│   ├── auth/            # Хелперы авторизации
│   ├── services/        # Telegram сервис
│   ├── supabase/        # Клиенты Supabase
│   ├── utils.ts         # Утилиты
│   └── validations/     # Zod схемы
├── types/               # TypeScript типы
└── middleware.ts         # Auth middleware
```

## Модули

| Модуль | Описание |
|--------|----------|
| Auth | Регистрация, вход, роли пользователей |
| Restaurants | CRUD ресторанов |
| Branches | Филиалы с геолокацией |
| Halls | Залы с сортировкой |
| Tables | Столы с уникальными кодами |
| QR Codes | Автогенерация QR для столов |
| Menu | Категории и блюда с фото |
| Reviews | Отзывы с sentiment-анализом |
| Waiter Calls | Вызов официанта через QR |
| Staff | Управление персоналом |
| Check-in/out | Отметка прихода/ухода |
| Shifts | Планирование смен |
| Telegram | Уведомления в Telegram |
| Analytics | Статистика и отчёты |
| Subscriptions | Тарифы (Basic/Pro/Enterprise) |
| Super Admin | Управление платформой |

## Роли

- **Super Admin** — управление всей платформой
- **Restaurant Admin** — владелец ресторана
- **Branch Manager** — менеджер филиала
- **Staff** — сотрудник
- **Client** — посетитель (публичный доступ)

## Публичные страницы

- `/r/[restaurantSlug]/b/[branchSlug]/t/[tableCode]` — QR-меню стола
- `/staff/check-in/[branchCode]` — Check-in персонала

## Деплой

Готов к деплою на **Vercel**:

```bash
npm run build
```

## Лицензия

Proprietary
