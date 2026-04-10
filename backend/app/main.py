# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.config import settings

# Создаем экземпляр приложения FastAPI
app = FastAPI(
    title="AI Music Lab API",
    description="Backend сервер для обработки аудио с помощью AI-эффектов",
    version="1.0.0",
)

# Настраиваем CORS, чтобы фронтенд (React) мог обращаться к нашему API.
# Без этого браузер заблокирует запросы с localhost:5173 на localhost:8000[reference:4].
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Укажите адрес вашего фронтенда
    allow_credentials=True,
    allow_methods=["*"],  # Разрешаем все методы (GET, POST, OPTIONS и т.д.)
    allow_headers=["*"],  # Разрешаем все заголовки
)

# Подключаем наш роутер с эндпоинтами
app.include_router(router)

# Эндпоинт для проверки, что сервер работает
@app.get("/")
async def root():
    return {"message": "AI Music Lab API is running!"}