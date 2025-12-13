import { motion, AnimatePresence } from 'framer-motion';

interface TranscriptDisplayProps {
  transcript: string;
  interimTranscript: string;
  isListening: boolean;
  className?: string;
}

export default function TranscriptDisplay({ transcript, interimTranscript, isListening, className = '' }: TranscriptDisplayProps) {
  const hasContent = transcript || interimTranscript;

  return (
    <div className={`relative ${className}`}>
      <AnimatePresence mode="wait">
        {hasContent ? (
          <motion.div key="transcript" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-center">
            {transcript && <p className="text-lg text-neutral-800 mb-1">{transcript}</p>}
            {interimTranscript && (
              <p className="text-lg text-neutral-400 italic">
                {interimTranscript}
                <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>|</motion.span>
              </p>
            )}
          </motion.div>
        ) : isListening ? (
          <motion.div key="listening" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
            <p className="text-neutral-400 italic">Listening...</p>
            <motion.div className="flex justify-center gap-1 mt-2" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
              {[0, 1, 2].map((i) => (
                <motion.div key={i} className="w-2 h-2 bg-primary-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </motion.div>
          </motion.div>
        ) : (
          <motion.p key="prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-neutral-400">Tap the mic to start talking</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
