# app/models.py
from pydantic import BaseModel

# Модель для тела ответа при успешной обработке
class ProcessResponse(BaseModel):
    success: bool
    message: str
    # Здесь можно добавить другие поля, например, URL на скачивание

# Модель для ответа с ошибкой
class ErrorResponse(BaseModel):
    success: bool = False
    error: str