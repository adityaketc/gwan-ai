import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Flame, Heart, Send, Mic, Square, Keyboard, AlertCircle } from 'lucide-react';
import { ventAPI } from '../services/api';
import { useUserStore } from '../stores/userStore';
import { useVoice } from '../hooks/useVoice';
import { Gwan } from '../components/mascot';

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
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
  const [voiceMethod, setVoiceMethod] = useState<'webspeech' | 'whisper'>('webspeech');
  const [showMethodSwitch, setShowMethodSwitch] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const webSpeechFailCountRef = useRef(0);

  // Web Speech API hook
  const {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    clearTranscript,
    isSupported: isWebSpeechSupported,
    error: webSpeechError,
  } = useVoice({
    continuous: false,
    autoSubmitOnSilence: true,
    silenceTimeout: 2000,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when mood is selected and in text mode
  useEffect(() => {
    if (mood && inputMode === 'text' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [mood, inputMode]);

  // Handle Web Speech transcript
  useEffect(() => {
    if (transcript && !isListening && voiceMethod === 'webspeech') {
      handleSendMessage(transcript);
      clearTranscript();
      webSpeechFailCountRef.current = 0; // Reset fail count on success
    }
  }, [transcript, isListening, voiceMethod]);

  // Handle Web Speech errors - only switch if it's a real failure
  useEffect(() => {
    if (webSpeechError && voiceMethod === 'webspeech') {
      console.log('Web Speech error:', webSpeechError);
      
      // Check if it's a permissions issue
      if (webSpeechError.includes('denied') || webSpeechError.includes('not-allowed')) {
        console.log('Microphone permission denied - keeping Web Speech mode so user can grant permission');
        return; // Don't auto-switch, let user grant permission
      }
      
      // Only auto-switch after a genuine failure
      webSpeechFailCountRef.current += 1;
      if (webSpeechFailCountRef.current >= 1 && webSpeechError.includes('Could not start')) {
        console.log('Web Speech genuinely failed, auto-switching to Whisper');
        setVoiceMethod('whisper');
        setShowMethodSwitch(true);
      }
    }
  }, [webSpeechError, voiceMethod]);

  // Update recording time for Whisper method
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingTime(0);
    }
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, [isRecording]);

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
    setIsLoading(true);

    try {
      const response = await ventAPI.sendMessage(content, mood);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: (response as any).response,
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

  // Start recording audio
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((track) => track.stop());
        
        // Transcribe and send
        await transcribeAndSend(audioBlob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Transcribe audio and send message
  const transcribeAndSend = async (audioBlob: Blob) => {
    setIsLoading(true);
    try {
      // Transcribe using backend
      const transcription = await ventAPI.transcribeAudio(audioBlob);
      
      if (transcription.text && transcription.text.trim()) {
        await handleSendMessage(transcription.text);
      } else {
        throw new Error('No speech detected');
      }
    } catch (error) {
      console.error('Transcription error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I couldn't understand that. Please try again or switch to typing.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Format recording time
  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle voice input based on method
  const handleVoiceStart = async () => {
    if (voiceMethod === 'webspeech') {
      await startListening();
    } else {
      await startRecording();
    }
  };

  const handleVoiceStop = () => {
    if (voiceMethod === 'webspeech') {
      stopListening();
    } else {
      stopRecording();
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
            <div className="w-24 h-24 mx-auto mb-6">
              <Gwan state="playful" size="md" />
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
    <div className={`h-screen bg-gradient-to-b ${currentColors.bg} flex flex-col`}>
      {/* Header - Sticky */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 bg-white border-b border-neutral-100">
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

      {/* Messages - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="flex flex-col items-center justify-center text-center py-12 px-6"
          >
            {/* Gwan Mascot */}
            <div className="w-32 h-32 mb-6">
              <Gwan 
                state={mood === 'vent' ? 'concerned' : 'excited'} 
                size="lg" 
              />
            </div>
            <p className="text-neutral-700 text-base font-medium mb-3 max-w-md">
              {mood === 'vent' 
                ? "This is a safe space. Share what's on your mind."
                : "Ready to crush it? Tell me what you're working on!"}
            </p>
            <p className="text-sm text-neutral-500 max-w-sm">
              {mood === 'vent'
                ? "Type whatever you're feeling — I'm just here to listen."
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
              className={`max-w-[80%] rounded-2xl px-4 py-3 relative ${
                message.role === 'user'
                  ? `${currentColors.message} text-white`
                  : 'bg-white text-neutral-800 border border-neutral-100'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="w-4 h-4 flex-shrink-0">
                    <Gwan state="playful" size="xs" noAnimation />
                  </div>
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
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-4 h-4 flex-shrink-0">
                  <Gwan state="thinking" size="xs" noAnimation />
                </div>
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

      {/* Input Area - Sticky */}
      <div className="sticky bottom-0 bg-white border-t border-neutral-200 p-4">
        {/* Voice Input Mode */}
        {inputMode === 'voice' ? (
          <div className="flex flex-col gap-3">
            {/* Mode Toggle and Method Switch */}
            <div className="flex justify-between items-center">
              {/* Show switch option for both methods */}
              <button
                onClick={() => {
                  setVoiceMethod(voiceMethod === 'webspeech' ? 'whisper' : 'webspeech');
                  webSpeechFailCountRef.current = 0;
                  setShowMethodSwitch(false);
                }}
                className={`flex items-center gap-1 text-xs transition-colors ${
                  showMethodSwitch && voiceMethod === 'whisper'
                    ? 'text-blue-600 hover:text-blue-700'
                    : 'text-neutral-400 hover:text-neutral-600'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                {voiceMethod === 'webspeech' ? 'Use recording mode' : 'Try live mode'}
              </button>
              <button
                onClick={() => setInputMode('text')}
                className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-700 transition-colors ml-auto"
              >
                <Keyboard className="w-3.5 h-3.5" />
                Switch to typing
              </button>
            </div>

            {/* Auto-switch notification */}
            <AnimatePresence>
              {showMethodSwitch && voiceMethod === 'whisper' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-xs text-blue-700"
                >
                  <p>✓ Switched to recording mode for better reliability</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Voice Button & Status */}
            <div className="flex flex-col items-center gap-3">
              {/* Status Animation */}
              <AnimatePresence>
                {(isListening || isRecording) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex items-center gap-2 text-sm text-neutral-600"
                  >
                    <div className={`w-2 h-2 rounded-full ${voiceMethod === 'webspeech' ? currentColors.message : 'bg-red-500'} animate-pulse`} />
                    <span>
                      {voiceMethod === 'webspeech' 
                        ? 'Listening...' 
                        : `Recording... ${formatRecordingTime(recordingTime)}`
                      }
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interim Transcript Display (Web Speech only) */}
              {voiceMethod === 'webspeech' && interimTranscript && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full p-3 bg-neutral-50 rounded-xl border border-neutral-200"
                >
                  <p className="text-sm text-neutral-600 italic">{interimTranscript}</p>
                </motion.div>
              )}

              {/* Large Voice Button */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={(isListening || isRecording) ? handleVoiceStop : handleVoiceStart}
                disabled={isLoading}
                className={`w-20 h-20 rounded-full ${
                  (isListening || isRecording)
                    ? 'bg-red-500 hover:bg-red-600' 
                    : `${currentColors.button}`
                } text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center`}
              >
                {(isListening || isRecording) ? (
                  <Square className="w-8 h-8" fill="white" />
                ) : (
                  <Mic className="w-8 h-8" />
                )}
              </motion.button>

              {/* Instruction Text */}
              <p className="text-xs text-neutral-500 text-center max-w-xs">
                {(isListening || isRecording)
                  ? voiceMethod === 'webspeech' 
                    ? 'Tap to stop & send' 
                    : 'Tap to stop & transcribe'
                  : isLoading
                    ? 'Processing...'
                    : voiceMethod === 'webspeech'
                      ? mood === 'vent' 
                        ? '🎤 Tap to speak (real-time)' 
                        : '🎤 Tap to share (real-time)'
                      : mood === 'vent' 
                        ? '🎙️ Tap to record' 
                        : '🎙️ Tap to record'
                }
              </p>

              {/* Method indicator */}
              <p className="text-[10px] text-neutral-400">
                {voiceMethod === 'webspeech' ? 'Live transcription' : 'Record & transcribe'}
              </p>
            </div>
          </div>
        ) : (
          /* Text Input Mode */
          <div className="flex flex-col gap-3">
            {/* Mode Toggle */}
            <div className="flex justify-end">
              <button
                onClick={() => setInputMode('voice')}
                className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-700 transition-colors"
              >
                <Mic className="w-3.5 h-3.5" />
                Switch to voice
              </button>
            </div>

            {/* Text Input Form */}
            <form onSubmit={handleTextSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={mood === 'vent' ? "What's on your mind..." : "What are you working on..."}
                className={`flex-1 px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 ${currentColors.ring} focus:border-transparent`}
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isLoading}
                className={`px-4 py-3 ${currentColors.button} text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
