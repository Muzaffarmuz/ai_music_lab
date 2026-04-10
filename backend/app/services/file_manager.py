# app/services/file_manager.py
import os
import uuid
import shutil
from fastapi import UploadFile
from app.config import settings

def save_uploaded_file(uploaded_file: UploadFile) -> str:
    """
    Сохраняет загруженный файл во временную директорию.
    Возвращает путь к сохраненному файлу.
    """
    # Генерируем уникальное имя, чтобы файлы разных пользователей не перезаписывали друг друга
    file_id = str(uuid.uuid4())
    # Сохраняем оригинальное расширение файла (например, .mp3)
    file_extension = os.path.splitext(uploaded_file.filename)[1]
    file_path = os.path.join(settings.TEMP_DIR, f"{file_id}{file_extension}")

    # Копируем содержимое загруженного файла в нужное место
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(uploaded_file.file, buffer)

    return file_path

def delete_temp_file(file_path: str):
    """Удаляет временный файл. ВАЖНО для экономии места!"""
    if os.path.exists(file_path):
        os.remove(file_path)