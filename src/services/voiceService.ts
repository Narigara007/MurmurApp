import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
  SpeechRecognizedEvent,
} from '@react-native-voice/voice';
import { Platform, PermissionsAndroid } from 'react-native';

export type VoiceListener = {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
};

class VoiceService {
  private listener: VoiceListener | null = null;
  private latestTranscript = '';

  constructor() {
    Voice.onSpeechStart = this.handleStart;
    Voice.onSpeechEnd = this.handleEnd;
    Voice.onSpeechResults = this.handleResults;
    Voice.onSpeechPartialResults = this.handlePartialResults;
    Voice.onSpeechError = this.handleError;
    Voice.onSpeechRecognized = this.handleRecognized;
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'Say-AI needs access to your microphone to capture voice notes.',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (e) {
        return false;
      }
    }
    // iOS permissions are auto-prompted on first Voice.start()
    return true;
  }

  async start(listener: VoiceListener, locale: string = 'en-US') {
    this.listener = listener;
    this.latestTranscript = '';

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      listener.onError('Microphone permission denied');
      return;
    }

    try {
      const available = await Voice.isAvailable();
      if (!available) {
        listener.onError('Speech recognition not available on this device');
        return;
      }
      await Voice.start(locale);
    } catch (e: any) {
      listener.onError(e?.message || 'Failed to start recording');
    }
  }

  async stop(): Promise<string> {
    try {
      await Voice.stop();
    } catch (e) {
      console.warn('[Voice] Stop error:', e);
    }
    return this.latestTranscript;
  }

  async cancel() {
    try {
      await Voice.cancel();
    } catch (e) {
      console.warn('[Voice] Cancel error:', e);
    }
    this.listener = null;
    this.latestTranscript = '';
  }

  destroy() {
    Voice.destroy().then(Voice.removeAllListeners).catch(() => {});
  }

  private handleStart = () => {
    this.listener?.onStart?.();
  };

  private handleEnd = () => {
    this.listener?.onEnd?.();
  };

  private handleRecognized = (_e: SpeechRecognizedEvent) => {
    // Optional: indicate phrase boundary
  };

  private handlePartialResults = (e: SpeechResultsEvent) => {
    const text = e.value?.[0] || '';
    if (text) {
      this.latestTranscript = text;
      this.listener?.onPartial(text);
    }
  };

  private handleResults = (e: SpeechResultsEvent) => {
    const text = e.value?.[0] || '';
    if (text) {
      this.latestTranscript = text;
      this.listener?.onFinal(text);
    }
  };

  private handleError = (e: SpeechErrorEvent) => {
    const msg = e.error?.message || 'Speech recognition error';
    this.listener?.onError(msg);
  };
}

export const voiceService = new VoiceService();
