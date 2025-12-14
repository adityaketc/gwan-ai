import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_BACKEND_URL || '';

interface Message {
  type: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export default function VoiceVent() {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sessionId] = useState(() => `vent_${Date.now()}`);
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError('Speech recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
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

      setTranscript(finalTranscript || interimTranscript);

      // If we have a final result, send it
      if (finalTranscript) {
        handleSendMessage(finalTranscript);
        setTranscript('');
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error !== 'no-speech') {
        setError(`Speech error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      // Restart if still listening
      if (isListening && !isProcessing && !isSpeaking) {
        try {
          recognition.start();
        } catch (e) {
          console.log('Recognition restart error:', e);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [isListening, isProcessing, isSpeaking]);

  // Send message to AI
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isProcessing) return;

    // Stop listening while processing
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text, timestamp: new Date() }]);
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/vent/chat`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, session_id: sessionId }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      const aiResponse = data.response;

      // Add AI message
      setMessages(prev => [...prev, { type: 'ai', text: aiResponse, timestamp: new Date() }]);

      // Speak the response
      speakText(aiResponse);

    } catch (err) {
      console.error('Chat error:', err);
      setError('Failed to get response. Please try again.');
      // Resume listening
      if (isListening) {
        startListening();
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Text to speech
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setError('Text-to-speech not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // Try to get a natural voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes('Samantha') || 
      v.name.includes('Google') ||
      v.name.includes('Natural') ||
      v.lang === 'en-US'
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      // Resume listening after AI finishes speaking
      if (isListening) {
        startListening();
      }
    };
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Start listening
  const startListening = useCallback(() => {
    if (recognitionRef.current && !isSpeaking && !isProcessing) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setError(null);
      } catch (e) {
        console.log('Already listening');
      }
    }
  }, [isSpeaking, isProcessing]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  // Toggle listening
  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Stop speaking
  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // Close vent
  const handleClose = () => {
    stopListening();
    stopSpeaking();
    navigate('/');
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-teal-900 via-teal-800 to-slate-900 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 safe-area-top">
        <button
          onClick={handleClose}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
        >
          <X className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-white font-semibold">Talk to Gwan</h1>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && !isListening && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center pt-20"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-teal-700/50 flex items-center justify-center">
              <span className="text-4xl">🦊</span>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">I'm here to listen</h2>
            <p className="text-teal-200 text-sm max-w-xs mx-auto">
              Tap the mic and share what's on your mind. No judgment, just support.
            </p>
          </motion.div>
        )}

        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.type === 'user'
                      ? 'bg-white text-slate-800 rounded-br-sm'
                      : 'bg-teal-700/50 text-white rounded-bl-sm'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Current transcript */}
        {transcript && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 text-center"
          >
            <p className="text-teal-200 text-sm italic">"{transcript}"</p>
          </motion.div>
        )}

        {/* Processing indicator */}
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex justify-start"
          >
            <div className="bg-teal-700/50 rounded-2xl px-4 py-3 rounded-bl-sm">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-teal-200 animate-spin" />
                <span className="text-teal-200 text-sm">Gwan is thinking...</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="px-4 py-2">
          <p className="text-red-300 text-sm text-center">{error}</p>
        </div>
      )}

      {/* Speaking indicator */}
      {isSpeaking && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pb-2"
        >
          <button
            onClick={stopSpeaking}
            className="w-full py-2 bg-teal-700/50 rounded-full flex items-center justify-center gap-2"
          >
            <Volume2 className="w-4 h-4 text-teal-200" />
            <span className="text-teal-200 text-sm">Gwan is speaking... tap to stop</span>
          </button>
        </motion.div>
      )}

      {/* Mic Button */}
      <div className="pb-10 pt-4 px-4 safe-area-bottom">
        <div className="flex flex-col items-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleListening}
            disabled={isProcessing || isSpeaking}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all ${
              isListening
                ? 'bg-red-500 animate-pulse'
                : 'bg-white'
            } disabled:opacity-50`}
          >
            {isListening ? (
              <MicOff className="w-8 h-8 text-white" />
            ) : (
              <Mic className={`w-8 h-8 ${isProcessing ? 'text-gray-400' : 'text-teal-600'}`} />
            )}
          </motion.button>
          
          <p className="text-teal-200 text-sm mt-3">
            {isListening ? 'Listening... tap to stop' : 'Tap to speak'}
          </p>
        </div>
      </div>
    </div>
  );
}
