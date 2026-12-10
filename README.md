# Fullstack бақылау жұмысы №2 — Task Manager

## Жоба идеясы
Пайдаланушы тіркеліп, жүйеге кіргеннен кейін жеке тапсырмаларын құра алады, өзгерте алады, аяқталған деп белгілейді және жоя алады. Тапсырмалар санаттармен байланысады.

## Стек
- Frontend: React, Vite, JavaScript, Fetch API
- Backend: Node.js, Express, Drizzle ORM
- Деректер қоры: PostgreSQL
- Авторизация: bcrypt және JWT

## Құрылымы
- `backend/` — REST API, авторизация, Drizzle схемасы және SQL
- `frontend/` — React интерфейсі

## Іске қосу

### 1. PostgreSQL
PostgreSQL орнатып, `fullstack_tasks` атты деректер қорын жасаңыз.

### 2. Backend
```bash
cd backend
npm install
```
`.env.example` файлын `.env` деп көшіріп, `DATABASE_URL` және `JWT_SECRET` мәндерін толтырыңыз.
```bash
npm run db:push
npm run db:seed
npm run dev
```
API: `http://localhost:4000`

### 3. Frontend
Жаңа терминалда:
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## Негізгі API эндпоинттері
| Әдіс | Жол | Сипаттамасы |
|---|---|---|
| POST | /api/auth/register | Тіркелу |
| POST | /api/auth/login | Кіру, JWT алу |
| GET | /api/me | Ағымдағы пайдаланушы |
| GET | /api/tasks | Тапсырмалар тізімі, category және q сүзгілері |
| POST | /api/tasks | Тапсырма қосу (JWT) |
| PUT | /api/tasks/:id | Тапсырманы өзгерту (JWT) |
| DELETE | /api/tasks/:id | Тапсырманы жою (JWT) |
| GET | /api/categories | Санаттар тізімі |
| POST | /api/categories | Санат қосу (JWT) |
| PUT | /api/categories/:id | Санатты өзгерту (JWT) |
| DELETE | /api/categories/:id | Санатты жою (JWT) |

## Деректер қоры
Үш кесте: `users`, `categories`, `tasks`. Бір пайдаланушыда бірнеше санат және тапсырма болуы мүмкін (1:N). Тапсырма санатпен байланысады. PK және FK SQL және Drizzle схемасында көрсетілген.

## ER диаграммасы
```mermaid
erDiagram
  USERS ||--o{ CATEGORIES : owns
  USERS ||--o{ TASKS : creates
  CATEGORIES ||--o{ TASKS : groups
  USERS { int id PK
    varchar name
    varchar email UK
    varchar password_hash
  }
  CATEGORIES { int id PK
    int user_id FK
    varchar name
  }
  TASKS { int id PK
    int user_id FK
    int category_id FK
    varchar title
    text description
    boolean completed
  }
```

## Қауіпсіздік
`.env`, `node_modules` және деректер қорының файлдары GitHub-қа жүктелмеуі керек. Тек `.env.example` үлгісі беріледі.
