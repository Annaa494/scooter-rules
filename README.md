# ПДД для СИМ — веб-приложение

Интерактивное обучение правилам для пользователей электросамокатов.

## Стек
- Backend: Python + FastAPI (in-memory хранилище, готово к миграции на SQLite/PostgreSQL)
- Frontend: React + Vite
- Auth: JWT

## Запуск

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Открыть: http://localhost:5173

## Что уже есть
- Регистрация / вход (JWT)
- Главная со списком тем правил
- Страница темы с правилами и штрафами
- Слой хранилища вынесен (`storage.py`) — легко заменить на БД