# app/services/audio_processor.py
import os
import uuid
from pydub import AudioSegment
import librosa
import soundfile as sf
import numpy as np
import shutil
from app.services import file_manager
from app.config import settings


import logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def apply_effect(input_path: str, effect: str) -> str:
    """
    Основная функция. Применяет запрошенный эффект к файлу.
    Возвращает путь к новому, обработанному файлу.
    """
    output_filename = f"processed_{uuid.uuid4()}.mp3"
    output_path = os.path.join(settings.TEMP_DIR, output_filename)

    try:
        if effect == "speed_up":
            y, sr = librosa.load(input_path, sr=None)
            y_fast = librosa.effects.time_stretch(y, rate=1.5)
            sf.write(output_path, y_fast, sr)
        # ... остальные эффекты ...
        else:
            shutil.copy(input_path, output_path)
        logger.info(f"Successfully applied effect, saved to {output_path}")
    except Exception as e:
        logger.error(f"Error applying effect {effect}: {str(e)}", exc_info=True)
        raise  # перебрасываем исключение, чтобы бэкенд вернул 500

    if effect == "speed_up":
        # Используем librosa для изменения скорости без изменения тональности
        # Загружаем аудио
        y, sr = librosa.load(input_path, sr=None)
        # Ускоряем в 1.5 раза
        y_fast = librosa.effects.time_stretch(y, rate=1.5) # type: ignore
        # Сохраняем результат
        sf.write(output_path, y_fast, sr)

    elif effect == "bassboosted":
        # Используем pydub для простого усиления баса
        sound = AudioSegment.from_file(input_path)
        # Низкочастотный фильтр (усиливаем частоты ниже ~300 Гц)
        # и добавляем +6 дБ к громкости
        boosted = sound.low_pass_filter(300).apply_gain(6)
        boosted.export(output_path, format="mp3")

    elif effect == "phonk_style":
        # Для примера: замедляем трек и делаем его более "грязным"
        # Загружаем аудио
        y, sr = librosa.load(input_path, sr=None)
        # Замедляем (скорость 0.85 от исходной)
        y_slow = librosa.effects.time_stretch(y, rate=0.85) # type: ignore
        # Добавляем реверберации (упрощенная симуляция)
        # В реальности нужна библиотека вроде pyrubberband или аудио-эффекты pydub
        sf.write(output_path, y_slow, sr)

    elif effect == "hard_style":
        # Эффект hard-style: ускорение + клиппинг (сжатие динамики)
        # Загружаем аудио
        y, sr = librosa.load(input_path, sr=None)
        # Ускоряем
        y_fast = librosa.effects.time_stretch(y, rate=1.25) # type: ignore
        # Применяем жесткое сжатие (упрощенная версия)
        # Обрезаем сигнал, чтобы создать эффект "перегруза"
        threshold = 0.7
        y_fast = np.where(y_fast > threshold, threshold, y_fast)
        y_fast = np.where(y_fast < -threshold, -threshold, y_fast)
        sf.write(output_path, y_fast, sr)

    elif effect == "change_voice":
        # Изменение голоса: сдвиг тональности вверх (на 5 полутонов)
        y, sr = librosa.load(input_path, sr=None)
        y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=5.0) # type: ignore
        sf.write(output_path, y_shifted, sr)

    elif effect == "style_transfer":
        # Для "стиля как в другой песне" нужна отдельная модель.
        # Пока вернем файл без изменений, но в будущем здесь будет интеграция с AI-моделью.
        # Для полноценной реализации можно использовать RVC, Demucs или другие инструменты.
        # На начальном этапе просто скопируем исходник.
        shutil.copy(input_path, output_path)

    else:
        # Если эффект не найден, возвращаем копию исходного файла
        shutil.copy(input_path, output_path)

    return output_path