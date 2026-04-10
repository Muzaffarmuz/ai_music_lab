import Waveform from './Waveform';

export default function AudioPlayer({ src, title }) {
  if (!src) return null;
  return <Waveform src={src} title={title} />;
}

/* import { useRef, useEffect } from 'react';

export default function AudioPlayer({ src, title }) {
  const audioRef = useRef(null);

  useEffect(() => {
    // Просто обновляем источник, если src изменился
    if (audioRef.current) {
      audioRef.current.load();
    }
  }, [src]);

  return (
    <div className="audio-player">
      <h4>{title}</h4>
      <audio ref={audioRef} controls src={src} style={{ width: '100%' }} />
    </div>
  );
} */