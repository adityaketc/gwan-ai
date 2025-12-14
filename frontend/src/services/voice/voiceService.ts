/**
 * Voice Service - Abstraction layer for speech recognition and synthesis
 * Uses Web Speech API with fallback support
 */

export interface VoiceServiceConfig {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
}

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
}

type TranscriptCallback = (transcript: string, isFinal: boolean) => void;
type ErrorCallback = (error: string) => void;
type StateCallback = (state: Partial<VoiceState>) => void;

class VoiceService {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private config: VoiceServiceConfig;
  private onTranscriptCallback: TranscriptCallback | null = null;
  private onErrorCallback: ErrorCallback | null = null;
  private onStateChangeCallback: StateCallback | null = null;
  private retryCount: number = 0;
  private maxRetries: number = 1; // Only retry once for Web Speech API
  private shouldBeListening: boolean = false;

  private state: VoiceState = {
    isListening: false,
    isSpeaking: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: false,
  };

  constructor(config: VoiceServiceConfig = {}) {
    this.config = {
      language: config.language || 'en-US',
      continuous: config.continuous ?? true,
      interimResults: config.interimResults ?? true,
    };

    this.initializeRecognition();
    this.initializeSynthesis();
  }

  private initializeRecognition() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('[VoiceService] Speech recognition not supported in this browser');
      return;
    }

    console.log('[VoiceService] Initializing speech recognition');
    this.recognition = new SpeechRecognition();
    this.recognition.lang = this.config.language!;
    this.recognition.continuous = this.config.continuous!;
    this.recognition.interimResults = this.config.interimResults!;

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      console.log('[VoiceService] Got result event');
      this.retryCount = 0; // Reset retry count on successful result
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        console.log('[VoiceService] Final transcript:', finalTranscript);
        this.updateState({ transcript: this.state.transcript + finalTranscript });
        this.onTranscriptCallback?.(finalTranscript, true);
      }

      if (interimTranscript) {
        this.updateState({ interimTranscript });
        this.onTranscriptCallback?.(interimTranscript, false);
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.log('[VoiceService] Recognition error:', event.error);
      
      // Handle different error types - be more permissive
      if (event.error === 'no-speech') {
        console.log('[VoiceService] No speech detected, stopping gracefully');
        this.shouldBeListening = false;
        this.updateState({ isListening: false });
        return;
      }
      
      if (event.error === 'aborted') {
        console.log('[VoiceService] Recognition aborted (user stopped)');
        return;
      }
      
      // For network errors, try once more then give up gracefully
      if (event.error === 'network') {
        console.log('[VoiceService] Network error - this often means permissions or initialization issue');
        if (this.retryCount === 0 && this.shouldBeListening) {
          this.retryCount++;
          console.log('[VoiceService] Trying once more...');
          setTimeout(() => {
            if (this.shouldBeListening) {
              this.restartRecognition();
            }
          }, 300);
          return;
        }
        // After one retry, report the real issue
        const errorMessage = event.error === 'network' 
          ? 'Could not start voice recognition. Check microphone permissions or try recording mode instead.'
          : this.getErrorMessage(event.error);
        this.updateState({ error: errorMessage, isListening: false });
        this.shouldBeListening = false;
        this.onErrorCallback?.(errorMessage);
        return;
      }
      
      // For not-allowed, give clear guidance
      if (event.error === 'not-allowed') {
        const errorMessage = 'Microphone access denied. Please allow microphone access in your browser settings.';
        this.updateState({ error: errorMessage, isListening: false });
        this.shouldBeListening = false;
        this.onErrorCallback?.(errorMessage);
        return;
      }
      
      const errorMessage = this.getErrorMessage(event.error);
      this.updateState({ error: errorMessage, isListening: false });
      this.shouldBeListening = false;
      this.onErrorCallback?.(errorMessage);
    };

    this.recognition.onend = () => {
      console.log('[VoiceService] Recognition ended, shouldBeListening:', this.shouldBeListening);
      
      // If we should still be listening (continuous mode), restart
      if (this.shouldBeListening && this.state.isListening) {
        console.log('[VoiceService] Restarting recognition (continuous mode)');
        setTimeout(() => {
          if (this.shouldBeListening) {
            this.restartRecognition();
          }
        }, 100);
        return;
      }
      
      this.updateState({ isListening: false, interimTranscript: '' });
    };

    this.recognition.onstart = () => {
      console.log('[VoiceService] Recognition started successfully');
      this.updateState({ isListening: true, error: null });
    };

    this.state.isSupported = true;
    console.log('[VoiceService] Speech recognition initialized successfully');
  }

  private restartRecognition() {
    if (!this.recognition) return;
    
    try {
      this.recognition.start();
    } catch (error: any) {
      if (error?.message?.includes('already started')) {
        // Already running, that's fine
        return;
      }
      console.warn('[VoiceService] Failed to restart recognition:', error);
    }
  }

  private initializeSynthesis() {
    if ('speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
    }
  }

  private getErrorMessage(error: string): string {
    const errorMessages: Record<string, string> = {
      'no-speech': 'No speech detected. Please try again.',
      'audio-capture': 'Microphone not available. Please check permissions.',
      'not-allowed': 'Microphone access denied. Please enable in browser settings.',
      'network': 'Network error. Please check your connection.',
      'aborted': 'Speech recognition stopped.',
    };
    return errorMessages[error] || `Speech recognition error: ${error}`;
  }

  private updateState(partial: Partial<VoiceState>) {
    this.state = { ...this.state, ...partial };
    this.onStateChangeCallback?.(partial);
  }

  async startListening(): Promise<void> {
    if (!this.recognition) throw new Error('Speech recognition not supported');
    if (this.state.isListening) {
      console.log('[VoiceService] Already listening, ignoring duplicate start');
      return;
    }
    
    // Reset state
    this.retryCount = 0;
    this.shouldBeListening = true;
    this.updateState({ transcript: '', interimTranscript: '', error: null });
    
    try {
      // Stop any ongoing recognition first
      try {
        this.recognition.abort();
        await new Promise(resolve => setTimeout(resolve, 50));
      } catch (e) {
        // Ignore abort errors
      }
      
      console.log('[VoiceService] Starting speech recognition...');
      this.recognition.start();
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      console.warn('[VoiceService] Recognition start error:', errorMsg);
      
      // If already started, that's actually OK - just ignore
      if (errorMsg.includes('already started')) {
        console.log('[VoiceService] Recognition already active, continuing...');
        return;
      }
      
      // For other errors, report them
      if (error?.message?.includes('already started')) {
        return;
      }
      this.shouldBeListening = false;
      throw error;
    }
  }

  stopListening(): void {
    console.log('[VoiceService] stopListening called, isListening:', this.state.isListening);
    this.shouldBeListening = false;
    this.retryCount = 0;
    if (this.recognition && this.state.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.warn('[VoiceService] Error stopping recognition:', e);
      }
    }
    this.updateState({ isListening: false, interimTranscript: '' });
  }

  async speak(text: string, options: { rate?: number; pitch?: number } = {}): Promise<void> {
    if (!this.synthesis) throw new Error('Speech synthesis not supported');
    this.synthesis.cancel();

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = this.config.language!;
      utterance.rate = options.rate ?? 1;
      utterance.pitch = options.pitch ?? 1;

      utterance.onstart = () => this.updateState({ isSpeaking: true });
      utterance.onend = () => { this.updateState({ isSpeaking: false }); resolve(); };
      utterance.onerror = (event) => { this.updateState({ isSpeaking: false }); reject(new Error(event.error)); };

      this.synthesis!.speak(utterance);
    });
  }

  stopSpeaking(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.updateState({ isSpeaking: false });
    }
  }

  onTranscript(callback: TranscriptCallback): void { this.onTranscriptCallback = callback; }
  onError(callback: ErrorCallback): void { this.onErrorCallback = callback; }
  onStateChange(callback: StateCallback): void { this.onStateChangeCallback = callback; }
  getState(): VoiceState { return { ...this.state }; }
  isSupported(): boolean { return this.state.isSupported; }
  isListening(): boolean { return this.state.isListening; }
  isSpeaking(): boolean { return this.state.isSpeaking; }
  setLanguage(language: string): void {
    this.config.language = language;
    if (this.recognition) this.recognition.lang = language;
  }
  destroy(): void {
    this.stopListening();
    this.stopSpeaking();
    this.onTranscriptCallback = null;
    this.onErrorCallback = null;
    this.onStateChangeCallback = null;
  }
}

export const voiceService = new VoiceService();
export { VoiceService };
