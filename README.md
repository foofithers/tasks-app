# Мои задачи — лабораторная работа 6 (Fullstack)

Приложение со списком задач: регистрация, вход, личные задачи каждого пользователя, выход.

- `server/` — Backend: Node.js + Express + SQLite (встроенный модуль `node:sqlite`)
- `client/` — Frontend: React + Vite

## Как устроена авторизация

- `POST /api/register` — регистрация (`{ "username", "password" }`), пароль хранится в виде хеша scrypt.
- `POST /api/login` — вход, при успехе возвращает имя пользователя.
- Клиент сохраняет имя в `localStorage` и передаёт его в URL всех запросов к задачам: `/api/tasks?user=имя`.
- Сервер по этому имени находит пользователя и отдаёт или меняет только его задачи.
- «Выйти» удаляет имя из `localStorage`.

Это упрощённая схема из задания (без JWT-токенов).

| Метод  | URL                        | Описание                       |
|--------|----------------------------|--------------------------------|
| POST   | /api/register              | регистрация                    |
| POST   | /api/login                 | вход                           |
| GET    | /api/tasks?user=имя        | задачи пользователя            |
| POST   | /api/tasks?user=имя        | добавить задачу `{ "title" }`  |
| PUT    | /api/tasks/:id?user=имя    | изменить статус `{ "completed" }` |
| DELETE | /api/tasks/:id?user=имя    | удалить задачу                 |

## Локальный запуск

Нужен Node.js 22.13 или новее. Откройте два окна командной строки.

Окно 1 — сервер:
```bash
cd server
npm install
npm start
```

Окно 2 — клиент:
```bash
cd client
npm install
npm run dev
```

Откройте адрес, который покажет Vite (обычно http://localhost:5173).

## Деплой

### 1. Загрузить проект на GitHub

Создайте репозиторий на github.com и загрузите в него всю папку `tasks-app` (через GitHub Desktop или кнопку «uploading an existing file»). Папки `node_modules` загружать не нужно.

### 2. Backend на Render

1. Зайдите на render.com, войдите через GitHub.
2. New → **Blueprint** → выберите репозиторий. Render прочитает `render.yaml` и создаст сервис `tasks-server`.
   Вручную (New → Web Service) указывайте: Root Directory `server`, Build Command `npm install`, Start Command `npm start`, Instance Type Free, переменная окружения `NODE_VERSION` = `22`.
3. Дождитесь статуса Live и скопируйте адрес вида `https://tasks-server-xxxx.onrender.com`.
   Откройте его в браузере — должно появиться `{"message":"Tasks API работает"}`.

### 3. Frontend на Vercel

1. Зайдите на vercel.com, войдите через GitHub.
2. Add New → Project → выберите репозиторий.
3. Root Directory: `client` (Framework Preset определится как Vite).
4. Environment Variables: `VITE_API_URL` = адрес сервера с Render (без `/` в конце).
5. Deploy. Ссылка вида `https://tasks-client-xxxx.vercel.app` — это и есть публичная ссылка на приложение.

Для Netlify: Base directory `client`, Build command `npm run build`, Publish directory `client/dist`, та же переменная `VITE_API_URL`.

## Особенности бесплатного Render

- Сервер «засыпает» после 15 минут без запросов, первое открытие может занять до минуты.
- Диск бесплатного сервиса временный: при перезапуске или новом деплое файл базы `tasks.db` создаётся заново, и зарегистрированные пользователи пропадают. Для демонстрации лабораторной этого достаточно; для постоянного хранения нужен платный диск Render или внешняя БД.
