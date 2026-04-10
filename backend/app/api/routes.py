# app/api/routes.py
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from fastapi.responses import FileResponse
import os
from app.services import file_manager, audio_processor
from app.models import ErrorResponse
from app.config import settings

# Создаем роутер, к которому потом подключим все эндпоинты
router = APIRouter()

@router.post(
    "/process",
    # Можно указать тип ответа для успешного и ошибочного случаев
    responses={
        status.HTTP_200_OK: {"description": "Аудиофайл успешно обработан"},
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Ошибка валидации"},
        status.HTTP_500_INTERNAL_SERVER_ERROR: {"model": ErrorResponse, "description": "Ошибка сервера"}
    }
)
async def process_audio(
    audio: UploadFile = File(...), # Файл ожидается в поле 'audio' формы
    effect: str = Form(...)        # Строка с эффектом ожидается в поле 'effect' формы
):
    """
    Эндпоинт для обработки аудиофайла.
    Принимает файл и название эффекта.
    Возвращает обработанный аудиофайл.
    """
    input_file_path = None
    output_file_path = None

    # 1. Проверка типа файла (базовая защита)
    if not audio.content_type.startswith("audio/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Загруженный файл не является аудио."
        )

    # 2. Сохраняем загруженный файл
    try:
        input_file_path = file_manager.save_uploaded_file(audio)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Не удалось сохранить файл: {str(e)}"
        )

    # 3. Применяем выбранный эффект
    try:
        output_file_path = audio_processor.apply_effect(input_file_path, effect)
    except Exception as e:
        # Если обработка не удалась, удаляем исходный файл и возвращаем ошибку
        if input_file_path:
            file_manager.delete_temp_file(input_file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Ошибка при обработке аудио: {str(e)}"
        )
    finally:
        # ВАЖНО: удаляем исходный файл, чтобы не засорять диск
        if input_file_path:
            file_manager.delete_temp_file(input_file_path)

    # 4. Возвращаем обработанный файл как ответ
    # FileResponse автоматически установит правильные заголовки для скачивания
    return FileResponse(
        path=output_file_path,
        media_type="audio/mpeg",
        filename=os.path.basename(output_file_path),
        # FastAPI удалит файл после отправки ответа, если мы укажем background=True
        # Но для простоты оставим его, а позже добавим отдельную очистку
    )