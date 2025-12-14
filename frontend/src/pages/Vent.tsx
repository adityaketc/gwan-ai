import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Flame, Heart } from 'lucide-react';
import { useVoice } from '../hooks/useVoice';
import VoiceButton from '../components/voice/VoiceButton';
import TranscriptDisplay from '../components/voice/TranscriptDisplay';
import { ventAPI } from '../services/api';
import { useUserStore } from '../stores/userStore';

type Mood = 'vent' | 'motivation' | null;

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Vent() {
  const user = useUserStore((state) => state.user);
  const [mood, setMood] = useState<Mood>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [textInput, setTextInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { 
    isListening, 
    transcript, 
    interimTranscript, 
    isSupported,
    error,
    toggleListening,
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

  // Colors based on mood
  const moodColors = {
    vent: {
      bg: 'from-purple-50 to-slate-100',
      accent: 'purple',
      button: 'bg-purple-500 hover:bg-purple-600',
      ring: 'focus:ring-purple-400',
      text: 'text-purple-600',
      light: 'bg-purple-100',
      message: 'bg-purple-500',
      mascot: '#8B5CF6' // Purple
    },
    motivation: {
      bg: 'from-amber-50 to-slate-100',
      accent: 'amber',
      button: 'bg-amber-500 hover:bg-amber-600',
      ring: 'focus:ring-amber-400',
      text: 'text-amber-600',
      light: 'bg-amber-100',
      message: 'bg-amber-500',
      mascot: '#F59E0B' // Amber
    }
  };

  const currentColors = mood ? moodColors[mood] : moodColors.vent;

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading || !mood) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setTextInput('');
    clearTranscript();
    setIsLoading(true);

    try {
      const response = await ventAPI.sendMessage(content, mood);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I couldn't process that. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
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

  // Mood Selection Screen
  if (!mood) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
        {/* Header */}
        <header className="flex items-center px-4 py-3 bg-white border-b border-neutral-100">
          <Link to="/" className="p-2 -ml-2 rounded-full hover:bg-neutral-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </Link>
          <h1 className="flex-1 text-center font-medium text-neutral-900 pr-8">Talk to Gwan</h1>
        </header>

        {/* Mood Selection */}
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            {/* Gwan Mascot */}
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-neutral-200 to-neutral-300 flex items-center justify-center">
              <span className="text-5xl">🦊</span>
            </div>
            <h2 className="text-xl font-semibold text-neutral-900 mb-2">
              Hey {user?.name?.split(' ')[0] || 'there'} 👋
            </h2>
            <p className="text-neutral-600">How are you feeling right now?</p>
          </motion.div>

          <div className="w-full max-w-sm space-y-4">
            {/* Vent Option */}
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              onClick={() => setMood('vent')}
              className="w-full p-4 bg-white rounded-2xl border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 transition-all flex items-center gap-4 group"
            >
              <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                <Heart className="w-7 h-7 text-purple-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-neutral-900">I need to vent</h3>
                <p className="text-sm text-neutral-500">Let it all out, I'm listening</p>
              </div>
            </motion.button>

            {/* Motivation Option */}
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              onClick={() => setMood('motivation')}
              className="w-full p-4 bg-white rounded-2xl border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-50 transition-all flex items-center gap-4 group"
            >
              <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                <Flame className="w-7 h-7 text-amber-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-neutral-900">I need motivation</h3>
                <p className="text-sm text-neutral-500">Let's get you fired up!</p>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  // Chat Screen
  return (
    <div className={`min-h-screen bg-gradient-to-b ${currentColors.bg} flex flex-col`}>
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-neutral-100">
        <button
          onClick={() => {
            setMood(null);
            setMessages([]);
          }}
          className="p-2 -ml-2 rounded-full hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </button>
        <div className="text-center flex-1">
          <h1 className="font-medium text-neutral-900">
            {mood === 'vent' ? 'Venting Session' : 'Motivation Boost'}
          </h1>
          <p className={`text-xs ${currentColors.text}`}>
            {mood === 'vent' ? "I'm here to listen" : "Let's get fired up!"}
          </p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
            {/* Colored Mascot */}
            <div 
              className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${currentColors.mascot}20` }}
            >
              <span className="text-4xl">🦊</span>
            </div>
            <p className="text-neutral-600 mb-2">
              {mood === 'vent' 
                ? "This is a safe space. Share what's on your mind."
                : "Ready to crush it? Tell me what you're working on!"}
            </p>
            <p className="text-sm text-neutral-500 max-w-sm mx-auto">
              {mood === 'vent'
                ? "Tap the mic and start talking, or type below."
                : "Let's turn that energy into action! 🔥"}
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
                  ? `${currentColors.message} text-white`
                  : 'bg-white text-neutral-800 border border-neutral-100'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">🦊</span>
                  <span className={`text-xs font-medium ${currentColors.text}`}>Gwan</span>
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
                <span className={`text-xs font-medium ${currentColors.text}`}>Gwan</span>
              </div>
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className={`w-2 h-2 rounded-full`}
                    style={{ backgroundColor: currentColors.mascot }}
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
            <div className="flex flex-col items-center gap-3">
              <VoiceButton
                isListening={isListening}
                isSupported={isSupported}
                onToggle={toggleListening}
                size="lg"
                disabled={isLoading}
              />
              {(isListening || transcript || interimTranscript) && (
                <TranscriptDisplay
                  transcript={transcript}
                  interimTranscript={interimTranscript}
                  isListening={isListening}
                  className="min-h-[40px]"
                />
              )}
            </div>
          </div>
        )}

        {/* Text Input */}
        <form onSubmit={handleTextSubmit} className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={error ? "Type your message..." : (isSupported ? "Or type here..." : "Type your message...")}
            className={`flex-1 px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 ${currentColors.ring}`}
            disabled={isLoading}
            autoFocus={!!error}
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isLoading}
            className={`px-6 py-3 ${currentColors.button} text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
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
            className={`mt-3 text-sm ${currentColors.text} hover:opacity-80 w-full text-center`}
          >
            Try voice again
          </button>
        )}
      </div>
    </div>
  );
}
