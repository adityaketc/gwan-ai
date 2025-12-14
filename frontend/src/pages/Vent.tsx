import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useVoice } from '../hooks/useVoice';
import VoiceButton from '../components/voice/VoiceButton';
import TranscriptDisplay from '../components/voice/TranscriptDisplay';
import { ventAPI } from '../services/api';
import { useUserStore } from '../stores/userStore';
import Gwan from '../components/mascot/Gwan';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Vent() {
  const user = useUserStore((state) => state.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [textInput, setTextInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { 
    isListening, 
    isSpeaking,
    transcript, 
    interimTranscript, 
    isSupported,
    error,
    toggleListening,
    speak,
    stopSpeaking,
    clearTranscript
  } = useVoice({
    autoSubmitOnSilence: true,
    silenceTimeout: 2000,
    onTranscript: (text, isFinal) => {
      if (isFinal && text.trim()) {
        handleSendMessage(text);
      }
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    const trimmedContent = content.trim();
    if (!trimmedContent || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedContent,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setTextInput('');
    clearTranscript();
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await ventAPI.sendMessage(trimmedContent, history);

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Speak response if TTS enabled
      if (ttsEnabled && !isSpeaking) {
        try {
          await speak(response.response);
        } catch (err) {
          console.error('TTS error:', err);
        }
      }
    } catch (error) {
      console.error('Vent error:', error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: "I'm here for you. Let's try that again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      handleSendMessage(textInput);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-neutral-100">
        <Link to="/" className="p-2 -ml-2 rounded-full hover:bg-neutral-100 transition-colors">
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </Link>
        <div className="text-center flex-1">
          <h1 className="font-medium text-neutral-900">Talk to Gwan</h1>
          <p className="text-xs text-teal-600">I'm here to listen</p>
        </div>
        <button
          onClick={() => {
            setTtsEnabled(!ttsEnabled);
            if (!ttsEnabled === false) stopSpeaking();
          }}
          className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
        >
          {ttsEnabled ? (
            <Volume2 className="w-5 h-5 text-teal-600" />
          ) : (
            <VolumeX className="w-5 h-5 text-neutral-400" />
          )}
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
            <Gwan state="playful" size="lg" className="mx-auto mb-4" />
            <p className="text-neutral-600 mb-2">Hey {user?.name || 'there'} 👋</p>
            <p className="text-sm text-neutral-500 max-w-sm mx-auto">
              This is a safe space. Talk about whatever's on your mind - I'm just here to listen.
            </p>
          </motion.div>
        )}

        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-teal-500 text-white'
                  : 'bg-white text-neutral-800 border border-neutral-100'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">🦊</span>
                  <span className="text-xs font-medium text-teal-600">Gwan</span>
                </div>
              )}
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-white rounded-2xl px-4 py-3 border border-neutral-100">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">🦊</span>
                <span className="text-xs font-medium text-teal-600">Gwan</span>
              </div>
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 bg-teal-400 rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-neutral-200 p-4">
        {/* Error Message */}
        {error && (
          <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-sm text-amber-800">{error}</p>
          </div>
        )}
        
        {/* Voice Input */}
        {isSupported && !error && (
          <div className="mb-4">
            <div className="flex flex-col items-center gap-4">
              <VoiceButton
                isListening={isListening}
                isSupported={isSupported}
                onToggle={toggleListening}
                size="xl"
                disabled={isLoading}
              />
              <TranscriptDisplay
                transcript={transcript}
                interimTranscript={interimTranscript}
                isListening={isListening}
                className="min-h-[60px]"
              />
            </div>
          </div>
        )}

        {/* Text Input */}
        <form onSubmit={handleTextSubmit} className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={error ? "Type your message here..." : (isSupported ? "Or type here..." : "Type your message...")}
            className="flex-1 px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-teal-400"
            disabled={isLoading}
            autoFocus={!!error}
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isLoading}
            className="px-6 py-3 bg-teal-500 text-white rounded-xl font-medium hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </form>
        
        {/* Retry voice button when there's an error */}
        {error && isSupported && (
          <button
            onClick={() => {
              clearTranscript();
              toggleListening();
            }}
            className="mt-3 text-sm text-teal-600 hover:text-teal-700 w-full text-center"
          >
            Try voice again
          </button>
        )}
      </div>
    </div>
  );
}
