import { useState, useEffect, useCallback, useRef } from 'react';
import { VoiceService, type VoiceState } from '../services/voice/voiceService';

interface UseVoiceOptions {
  language?: string;
  continuous?: boolean;
  onTranscript?: (text: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  autoSubmitOnSilence?: boolean;
  silenceTimeout?: number;
}

export function useVoice(options: UseVoiceOptions = {}) {
  const {
    language = 'en-US',
    continuous = true,
    onTranscript,
    onError,
    autoSubmitOnSilence = false,
    silenceTimeout = 1500,
  } = options;

  const [state, setState] = useState<VoiceState>({
    isListening: false,
    isSpeaking: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: false,
  });

  const voiceServiceRef = useRef<VoiceService | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);
  const autoSubmitRef = useRef(autoSubmitOnSilence);
  const silenceTimeoutRef = useRef(silenceTimeout);
  const isInitializedRef = useRef(false);

  // Update refs when values change (without triggering re-init)
  useEffect(() => { onTranscriptRef.current = onTranscript; }, [onTranscript]);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);
  useEffect(() => { autoSubmitRef.current = autoSubmitOnSilence; }, [autoSubmitOnSilence]);
  useEffect(() => { silenceTimeoutRef.current = silenceTimeout; }, [silenceTimeout]);

  // Initialize voice service only once
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    console.log('[useVoice] Initializing voice service');
    voiceServiceRef.current = new VoiceService({ language, continuous, interimResults: true });
    const service = voiceServiceRef.current;

    service.onTranscript((text, isFinal) => {
      onTranscriptRef.current?.(text, isFinal);
      if (isFinal && autoSubmitRef.current) {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (service.isListening()) service.stopListening();
        }, silenceTimeoutRef.current);
      }
    });

    service.onError((error) => onErrorRef.current?.(error));
    service.onStateChange((partial) => {
      console.log('[useVoice] State change:', partial);
      setState((prev) => ({ ...prev, ...partial }));
    });
    setState((prev) => ({ ...prev, isSupported: service.isSupported() }));

    return () => {
      console.log('[useVoice] Cleaning up voice service');
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      service.destroy();
      isInitializedRef.current = false;
    };
  }, []); // Empty dependency array - only run once

  const startListening = useCallback(async () => {
    console.log('[useVoice] startListening called');
    try { 
      await voiceServiceRef.current?.startListening(); 
    } catch (error) { 
      console.error('[useVoice] startListening error:', error);
      onErrorRef.current?.(error instanceof Error ? error.message : 'Failed to start listening'); 
    }
  }, []);

  const stopListening = useCallback(() => {
    console.log('[useVoice] stopListening called');
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    voiceServiceRef.current?.stopListening();
  }, []);

  const toggleListening = useCallback(async () => {
    console.log('[useVoice] toggleListening called, isListening:', state.isListening);
    if (state.isListening) {
      stopListening();
    } else {
      await startListening();
    }
  }, [state.isListening, startListening, stopListening]);

  const speak = useCallback(async (text: string) => {
    try { await voiceServiceRef.current?.speak(text); }
    catch (error) { onErrorRef.current?.(error instanceof Error ? error.message : 'Failed to speak'); }
  }, []);

  const stopSpeaking = useCallback(() => { voiceServiceRef.current?.stopSpeaking(); }, []);
  const clearTranscript = useCallback(() => { setState((prev) => ({ ...prev, transcript: '', interimTranscript: '' })); }, []);
  const setLanguage = useCallback((lang: string) => { voiceServiceRef.current?.setLanguage(lang); }, []);

  return {
    isListening: state.isListening,
    isSpeaking: state.isSpeaking,
    transcript: state.transcript,
    interimTranscript: state.interimTranscript,
    error: state.error,
    isSupported: state.isSupported,
    startListening,
    stopListening,
    toggleListening,
    speak,
    stopSpeaking,
    clearTranscript,
    setLanguage,
    currentText: state.transcript + state.interimTranscript,
    hasContent: state.transcript.length > 0 || state.interimTranscript.length > 0,
  };
}
