import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Image as ImageIcon, Mic, Loader2, Play, Pause } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  message_id: string;
  user_id: string;
  user_name: string;
  content: string;
  message_type: 'text' | 'image' | 'audio';
  image_url?: string;
  audio_url?: string;
  created_at: string;
}

interface GroupChatProps {
  cohortId: string;
  messages: Message[];
  currentUserId: string;
  currentUserName: string;
  onSendMessage: (content: string, imageUrl?: string, audioUrl?: string, messageType?: string) => Promise<void>;
}

export default function GroupChat({
  cohortId,
  messages,
  currentUserId,
  currentUserName,
  onSendMessage,
}: GroupChatProps) {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendText = async () => {
    if (!inputText.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSendMessage(inputText, undefined, undefined, 'text');
      setInputText('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // For demo, use a placeholder image
    // In production, upload to storage and get URL
    const demoImageUrl = URL.createObjectURL(file);
    
    setIsSending(true);
    try {
      await onSendMessage('Shared an image', demoImageUrl, undefined, 'image');
    } catch (error) {
      console.error('Error sending image:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleVoiceNote = async () => {
    // Demo: Toggle recording state
    setIsRecording(!isRecording);
    
    if (isRecording) {
      // Simulate voice note upload
      setIsSending(true);
      try {
        await onSendMessage('Voice message', undefined, 'demo_audio.mp3', 'audio');
      } catch (error) {
        console.error('Error sending voice note:', error);
      } finally {
        setIsSending(false);
        setIsRecording(false);
      }
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'just now';
    }
  };

  const isOwnMessage = (userId: string) => userId === currentUserId;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-neutral-50">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-neutral-500 mb-2">No messages yet</p>
              <p className="text-sm text-neutral-400">Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((message, index) => {
            const isOwn = isOwnMessage(message.user_id);
            const showAvatar = index === 0 || messages[index - 1].user_id !== message.user_id;

            return (
              <motion.div
                key={message.message_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                {!isOwn && (
                  <div className="flex-shrink-0">
                    {showAvatar ? (
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary-600">
                          {message.user_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    ) : (
                      <div className="w-8" />
                    )}
                  </div>
                )}

                {/* Message Bubble */}
                <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  {/* Sender Name (only for others) */}
                  {!isOwn && showAvatar && (
                    <p className="text-xs text-neutral-600 mb-1 px-2">{message.user_name}</p>
                  )}

                  {/* Message Content */}
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isOwn
                        ? 'bg-primary-500 text-white rounded-br-sm'
                        : 'bg-white text-neutral-900 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {/* Text Message */}
                    {message.message_type === 'text' && (
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    )}

                    {/* Image Message */}
                    {message.message_type === 'image' && (
                      <div>
                        {message.content && message.content !== 'Shared an image' && (
                          <p className="text-sm mb-2">{message.content}</p>
                        )}
                        <img
                          src={message.image_url}
                          alt="Shared"
                          className="rounded-lg max-w-full h-auto"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Audio Message */}
                    {message.message_type === 'audio' && (
                      <div className="flex items-center gap-2 min-w-[200px]">
                        <button className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
                          <Play className="w-4 h-4" />
                        </button>
                        <div className="flex-1 h-8 bg-white/20 rounded-full flex items-center px-2">
                          <div className="w-full h-1 bg-white/30 rounded-full">
                            <div className="h-1 bg-white rounded-full w-0" />
                          </div>
                        </div>
                        <span className="text-xs opacity-80">0:00</span>
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <p className={`text-xs text-neutral-500 mt-1 px-2 ${isOwn ? 'text-right' : 'text-left'}`}>
                    {formatTime(message.created_at)}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Image Upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isSending}
            className="p-2 rounded-full hover:bg-neutral-100 transition-colors disabled:opacity-50"
          >
            <ImageIcon className="w-5 h-5 text-neutral-600" />
          </button>

          {/* Voice Note */}
          <button
            onClick={handleVoiceNote}
            disabled={isSending}
            className={`p-2 rounded-full transition-colors disabled:opacity-50 ${
              isRecording ? 'bg-red-100 hover:bg-red-200' : 'hover:bg-neutral-100'
            }`}
          >
            <Mic className={`w-5 h-5 ${isRecording ? 'text-red-600' : 'text-neutral-600'}`} />
          </button>

          {/* Text Input */}
          <div className="flex-1 flex items-center gap-2 bg-neutral-100 rounded-full px-4 py-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendText()}
              placeholder="Type a message..."
              disabled={isSending}
              className="flex-1 bg-transparent border-none outline-none text-neutral-900 placeholder:text-neutral-500"
            />
          </div>

          {/* Send Button */}
          <button
            onClick={handleSendText}
            disabled={!inputText.trim() || isSending}
            className="p-2 rounded-full bg-primary-500 hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            ) : (
              <Send className="w-5 h-5 text-white" />
            )}
          </button>
        </div>

        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 flex items-center justify-center gap-2 text-sm text-red-600"
          >
            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
            Recording voice message... (tap mic to send)
          </motion.div>
        )}
      </div>
    </div>
  );
}
