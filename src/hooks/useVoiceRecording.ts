import { useState, useEffect, useRef, useCallback } from 'react';
import { voiceService } from '../services/voiceService';

export function useVoiceRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      voiceService.cancel();
    };
  }, []);

  const start = useCallback(async () => {
    setTranscript('');
    setError(null);
    setDuration(0);
    setIsRecording(true);

    intervalRef.current = setInterval(() => {
      setDuration(d => d + 1);
    }, 1000);

    await voiceService.start({
      onPartial: (text) => setTranscript(text),
      onFinal: (text) => setTranscript(text),
      onError: (err) => {
        setError(err);
        setIsRecording(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
      },
    });
  }, []);

  const stop = useCallback(async (): Promise<string> => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRecording(false);
    const final = await voiceService.stop();
    return final || transcript;
  }, [transcript]);

  const cancel = useCallback(async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    await voiceService.cancel();
    setIsRecording(false);
    setTranscript('');
    setDuration(0);
    setError(null);
  }, []);

  return { isRecording, transcript, error, duration, start, stop, cancel };
}
