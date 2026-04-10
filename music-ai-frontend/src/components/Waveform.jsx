import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';

export default function Waveform({ src, title }) {
  const containerRef = useRef(null);
  const wavesurferRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [duration, setDuration] = useState('0:00');

  useEffect(() => {
    if (!containerRef.current || !src) return;

    let isMounted = true;

    const initWaveSurfer = async () => {
      // Если старый экземпляр существует и не уничтожен
      if (wavesurferRef.current && typeof wavesurferRef.current.destroy === 'function') {
        try {
          wavesurferRef.current.destroy();
        } catch (err) {
          console.warn('Destroy error:', err);
        }
        wavesurferRef.current = null;
      }

      const wavesurfer = WaveSurfer.create({
        container: containerRef.current,
        waveColor: '#4f9eff',
        progressColor: '#1db954',
        cursorColor: '#333',
        barWidth: 2,
        barRadius: 3,
        cursorWidth: 1,
        height: 80,
        normalize: true,
        responsive: true,
      });

      // Обработчики событий
      wavesurfer.on('ready', () => {
        if (!isMounted) return;
        const dur = wavesurfer.getDuration();
        setDuration(formatTime(dur));
        setCurrentTime('0:00');
      });

      wavesurfer.on('audioprocess', () => {
        if (!isMounted) return;
        const time = wavesurfer.getCurrentTime();
        setCurrentTime(formatTime(time));
      });

      wavesurfer.on('play', () => {
        if (isMounted) setIsPlaying(true);
      });
      wavesurfer.on('pause', () => {
        if (isMounted) setIsPlaying(false);
      });
      wavesurfer.on('finish', () => {
        if (isMounted) setIsPlaying(false);
      });
      wavesurfer.on('error', (err) => {
        console.error('WaveSurfer error:', err);
      });

      try {
        await wavesurfer.load(src);
      } catch (err) {
        console.error('Load error:', err);
      }

      if (isMounted) {
        wavesurferRef.current = wavesurfer;
      } else {
        // Если компонент уже размонтирован, уничтожаем экземпляр
        wavesurfer.destroy();
      }
    };

    initWaveSurfer();

    return () => {
      isMounted = false;
      if (wavesurferRef.current) {
        try {
          wavesurferRef.current.destroy();
        } catch (err) {
          // Игнорируем ошибки при размонтировании
        }
        wavesurferRef.current = null;
      }
    };
  }, [src]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handlePlayPause = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.playPause();
    }
  };

  return (
    <div className="waveform-container">
      <div className="waveform-title">{title}</div>
      <div ref={containerRef} className="waveform" />
      <div className="waveform-controls">
        <button onClick={handlePlayPause} className="waveform-play-btn">
          {isPlaying ? '⏸️' : '▶️'}
        </button>
        <span className="waveform-time">{currentTime} / {duration}</span>
      </div>
    </div>
  );
}