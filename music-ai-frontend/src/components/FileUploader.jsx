import { useRef } from 'react';

export default function FileUploader({ onFileSelect }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && (file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|ogg|flac)$/i))) {
      onFileSelect(file);
    } else {
      alert('Пожалуйста, выберите аудиофайл (MP3, WAV, OGG, FLAC)');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('audio/')) {
      onFileSelect(file);
    } else {
      alert('Перетащите аудиофайл');
    }
  };

  return (
    <div
      className="uploader"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current.click()}
      style={{
        border: '2px dashed #ccc',
        borderRadius: '20px',
        padding: '40px',
        margin: '20px 0',
        cursor: 'pointer',
        backgroundColor: '#fafafa'
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="audio/*"
        style={{ display: 'none' }}
      />
      <p>📁 Нажмите или перетащите аудиофайл сюда</p>
      <small>Поддерживаются MP3, WAV, OGG, FLAC</small>
    </div>
  );
}