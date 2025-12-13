import { motion } from 'framer-motion';
import { format } from 'date-fns';
import type { ChatMessage as ChatMessageType } from '../../types';

interface ChatMessageProps {
  message: ChatMessageType;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[85%] ${
          isUser
            ? 'bg-primary-500 text-white rounded-2xl rounded-br-md'
            : 'bg-white border border-neutral-100 text-neutral-800 rounded-2xl rounded-bl-md shadow-sm'
        } px-4 py-3`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm">🦊</span>
            <span className="text-xs font-medium text-primary-600">Kira</span>
          </div>
        )}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
        <p
          className={`text-xs mt-1 ${
            isUser ? 'text-primary-100' : 'text-neutral-400'
          }`}
        >
          {format(new Date(message.timestamp), 'h:mm a')}
        </p>
      </div>
    </motion.div>
  );
}
