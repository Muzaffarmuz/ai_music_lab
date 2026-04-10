import { useState } from 'react';
import axios from 'axios';
import FileUploader from './components/FileUploader';
import EffectSelector from './components/EffectSelector';
import AudioPlayer from './components/AudioPlayer';
import './App.css';

function App() {
  const [audioFile, setAudioFile] = useState(null);
  const [processedFile, setProcessedFile] = useState(null);
  const [selectedEffect, setSelectedEffect] = useState('speed_up');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  // Новые состояния: имя файла (без расширения), расширение, метаданные для скачивания
  const [originalFileName, setOriginalFileName] = useState('');
  const [trackTitle, setTrackTitle] = useState('');
  const [trackArtist, setTrackArtist] = useState('');

  // При выборе файла извлекаем имя и расширение
  const handleFileSelect = (file) => {
    setAudioFile(file);
    setProcessedFile(null);
    setError('');
    
    // Получаем имя без расширения
    const fullName = file.name;
    const lastDot = fullName.lastIndexOf('.');
    const nameWithoutExt = lastDot === -1 ? fullName : fullName.substring(0, lastDot);
    const ext = lastDot === -1 ? '' : fullName.substring(lastDot + 1);
    
    setOriginalFileName(nameWithoutExt);
    // Заполняем поля по умолчанию: название = имя файла, исполнитель = "Unknown"
    setTrackTitle(nameWithoutExt);
    setTrackArtist('Unknown');
  };

  const handleEffectChange = (effect) => {
    setSelectedEffect(effect);
  };

  const handleClear = () => {
    setAudioFile(null);
    setProcessedFile(null);
    setError('');
    setOriginalFileName('');
    setTrackTitle('');
    setTrackArtist('');
  };

  const handleProcess = async () => {
    if (!audioFile) {
      setError('Сначала загрузите аудиофайл');
      return;
    }

    setIsProcessing(true);
    setError('');

    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('effect', selectedEffect);

    try {
      // Реальный запрос к бэкенду (пока заглушка, замените когда бэкенд готов)
      const response = await axios.post('http://localhost:8000/process', formData, {
        responseType: 'blob'
      });
      
      console.log('Response status:', response.status);
      console.log('Content-Type:', response.headers['content-type']);
      console.log('Blob size:', response.data.size)
      
      if (response.data.size === 0) {
        throw new Error('Получен пустой файл');
      }
      
      const processedUrl = URL.createObjectURL(response.data);
      setProcessedFile(processedUrl);
      console.log('Created object URL:', processedUrl);
      // ВРЕМЕННАЯ ЗАГЛУШКА (имитируем обработку)
      //await new Promise(resolve => setTimeout(resolve, 2000));
      //const fakeProcessedUrl = URL.createObjectURL(audioFile);
      //setProcessedFile(fakeProcessedUrl);
    } catch (err) {
      setError('Ошибка обработки: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Функция скачивания с пользовательским именем
  const handleDownload = () => {
    if (!processedFile) return;
    
    // Формируем имя файла: "Название - Исполнитель_эффект.mp3"
    const effectSuffix = `_${selectedEffect}`;
    let fileName = `${trackArtist} - ${trackTitle}${effectSuffix}.mp3`;
    // Убираем недопустимые символы в именах файлов Windows
    fileName = fileName.replace(/[<>:"/\\|?*]/g, '');
    
    // Создаём ссылку для скачивания
    const a = document.createElement('a');
    a.href = processedFile;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="app">
      <h1>🎵 AI Music Lab</h1>
      <FileUploader onFileSelect={handleFileSelect} />
      
      {audioFile && (
        <>
          <AudioPlayer src={URL.createObjectURL(audioFile)} title="Исходный трек" />
          <EffectSelector selected={selectedEffect} onChange={handleEffectChange} />
          
          <div className="button-group">
            <button 
              onClick={handleProcess} 
              disabled={isProcessing}
              className="process-btn"
            >
              {isProcessing ? 'Обработка...' : '🎛️ Применить эффект'}
            </button>
            <button 
              onClick={handleClear}
              className="clear-btn"
            >
              🗑️ Очистить
            </button>
          </div>
          
          {error && <div className="error">{error}</div>}
          
          {processedFile && (
            <>
              <hr />
              <AudioPlayer src={processedFile} title="Обработанный трек" />
              
              <div className="download-section">
                <h3>💾 Сохранить результат</h3>
                <div className="download-fields">
                  <label>
                    Исполнитель:
                    <input 
                      type="text" 
                      value={trackArtist} 
                      onChange={(e) => setTrackArtist(e.target.value)}
                      placeholder="Имя исполнителя"
                    />
                  </label>
                    <label>
                    Название:
                    <input 
                      type="text" 
                      value={trackTitle} 
                      onChange={(e) => setTrackTitle(e.target.value)}
                      placeholder="Название песни"
                    />
                  </label>
                </div>
                <button onClick={handleDownload} className="download-btn">
                  ⬇️ Скачать
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default App;