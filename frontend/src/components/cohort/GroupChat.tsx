import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Image as ImageIcon, Mic, Loader2, UserPlus, X, Square } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cohortAPI, uploadAPI } from '../../services/api';
import AudioPlayer from './AudioPlayer';

interface Message {
  message_id: string;
  user_id: string;
  user_name: string;
  content: string;
  message_type: 'text' | 'image' | 'audio';
  image_url?: string;
  audio_url?: string;
  audio_duration?: number;
  created_at: string;
}

interface GroupChatProps {
  cohortId: string;
  currentUserId: string;
  currentUserName: string;
  currentUserEmail: string;
  cohortName: string;
  onShowAddMember: () => void;
}

const ADMIN_EMAIL = 'adityak2920@gmail.com';
const POLL_INTERVAL = 3000; // Poll every 3 seconds

export default function GroupChat({
  cohortId,
  currentUserId,
  currentUserName,
  currentUserEmail,
  cohortName,
  onShowAddMember,
}: GroupChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  const isAdmin = currentUserEmail === ADMIN_EMAIL;

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    try {
      const response = await cohortAPI.getMessages(cohortId, 100);
      setMessages(response.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  }, [cohortId]);

  // Initial load and polling
  useEffect(() => {
    fetchMessages();
    
    // Set up polling
    const pollInterval = setInterval(fetchMessages, POLL_INTERVAL);
    
    return () => clearInterval(pollInterval);
  }, [fetchMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Send text message
  const handleSendText = async () => {
    if (!inputText.trim() || isSending) return;

    const text = inputText.trim();
    setInputText('');
    setIsSending(true);

    try {
      await cohortAPI.sendMessage(cohortId, text, 'text');
      await fetchMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      setInputText(text); // Restore text on error
    } finally {
      setIsSending(false);
    }
  };

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    setIsSending(true);

    try {
      // Upload image
      const uploadResponse = await uploadAPI.uploadFile(file, 'image');
      const imageUrl = uploadResponse.url;

      // Send message with image
      await cohortAPI.sendMessage(cohortId, '', 'image', imageUrl);
      await fetchMessages();
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsSending(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      // Start timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  // Stop recording and send
  const stopRecording = async () => {
    if (!mediaRecorderRef.current || !isRecording) return;

    return new Promise<void>((resolve) => {
      const mediaRecorder = mediaRecorderRef.current!;
      
      mediaRecorder.onstop = async () => {
        // Clear timer
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }

        // Stop all tracks
        mediaRecorder.stream.getTracks().forEach((track) => track.stop());

        // Create audio blob
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const duration = recordingDuration;

        setIsRecording(false);
        setRecordingDuration(0);
        setIsSending(true);

        try {
          // Create file from blob
          const audioFile = new File([audioBlob], `voice_${Date.now()}.webm`, {
            type: 'audio/webm',
          });

          // Upload audio
          const uploadResponse = await uploadAPI.uploadFile(audioFile, 'audio');
          const audioUrl = uploadResponse.url;

          // Send message with audio
          await cohortAPI.sendMessage(
            cohortId,
            'Voice message',
            'audio',
            undefined,
            audioUrl,
            duration
          );
          await fetchMessages();
        } catch (error) {
          console.error('Error uploading voice note:', error);
          alert('Failed to send voice message. Please try again.');
        } finally {
          setIsSending(false);
        }

        resolve();
      };

      mediaRecorder.stop();
    });
  };

  // Cancel recording
  const cancelRecording = () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    setIsRecording(false);
    setRecordingDuration(0);
    audioChunksRef.current = [];
    mediaRecorderRef.current = null;
  };

  // Toggle audio playback
  const toggleAudioPlayback = (messageId: string, audioUrl: string) => {
    let audio = audioElementsRef.current.get(messageId);
    
    if (!audio) {
      audio = new Audio(audioUrl);
      audio.onended = () => setPlayingAudioId(null);
      audioElementsRef.current.set(messageId, audio);
    }

    if (playingAudioId === messageId) {
      audio.pause();
      setPlayingAudioId(null);
    } else {
      // Pause any currently playing audio
      audioElementsRef.current.forEach((a, id) => {
        if (id !== messageId) a.pause();
      });
      audio.play();
      setPlayingAudioId(messageId);
    }
  };

  // Format time
  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'just now';
    }
  };

  // Format recording duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isOwnMessage = (userId: string) => userId === currentUserId;

  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-neutral-50 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        <p className="text-neutral-500 mt-2">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-neutral-50">
      {/* Chat Header with Admin Button */}
      {isAdmin && (
        <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-neutral-500">Admin Mode</span>
          <button
            onClick={onShowAddMember}
            className="flex items-center gap-1 text-xs bg-primary-50 text-primary-600 px-3 py-1.5 rounded-full hover:bg-primary-100 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Member
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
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
                initial={{ opacity: 0, y: 10 }}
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
                <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  {/* Sender Name */}
                  {!isOwn && showAvatar && (
                    <p className="text-xs text-neutral-600 mb-1 px-2">{message.user_name}</p>
                  )}

                  {/* Message Content */}
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isOwn
                        ? 'bg-primary-500 text-white rounded-br-sm'
                        : 'bg-white text-neutral-900 rounded-bl-sm shadow-sm border border-neutral-100'
                    }`}
                  >
                    {/* Text Message */}
                    {message.message_type === 'text' && (
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    )}

                    {/* Image Message */}
                    {message.message_type === 'image' && message.image_url && (
                      <div className="max-w-[250px]">
                        <img
                          src={message.image_url.startsWith('http') ? message.image_url : `${window.location.origin}${message.image_url}`}
                          alt="Shared"
                          className="rounded-lg w-full h-auto"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Audio Message */}
                    {message.message_type === 'audio' && message.audio_url && (
                      <div className="flex items-center gap-3 min-w-[180px]">
                        <button
                          onClick={() => toggleAudioPlayback(message.message_id, message.audio_url!.startsWith('http') ? message.audio_url! : `${window.location.origin}${message.audio_url}`)}
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                            isOwn ? 'bg-white/20 hover:bg-white/30' : 'bg-primary-100 hover:bg-primary-200'
                          }`}
                        >
                          {playingAudioId === message.message_id ? (
                            <Pause className={`w-5 h-5 ${isOwn ? 'text-white' : 'text-primary-600'}`} />
                          ) : (
                            <Play className={`w-5 h-5 ${isOwn ? 'text-white' : 'text-primary-600'}`} />
                          )}
                        </button>
                        <div className="flex-1">
                          <div className={`h-1 rounded-full ${isOwn ? 'bg-white/30' : 'bg-neutral-200'}`}>
                            <div className={`h-1 rounded-full w-0 ${isOwn ? 'bg-white' : 'bg-primary-500'}`} />
                          </div>
                          {message.audio_duration && (
                            <span className={`text-xs mt-1 block ${isOwn ? 'text-white/80' : 'text-neutral-500'}`}>
                              {formatDuration(Math.round(message.audio_duration))}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <p className={`text-[10px] text-neutral-400 mt-1 px-2 ${isOwn ? 'text-right' : 'text-left'}`}>
                    {formatTime(message.created_at)}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Recording Indicator */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-red-50 border-t border-red-100 px-4 py-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-600 font-medium">Recording... {formatDuration(recordingDuration)}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={cancelRecording}
                  className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <button
                  onClick={stopRecording}
                  className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      {!isRecording && (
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
              title="Send image"
            >
              <ImageIcon className="w-5 h-5 text-neutral-600" />
            </button>

            {/* Voice Record */}
            <button
              onClick={startRecording}
              disabled={isSending}
              className="p-2 rounded-full hover:bg-neutral-100 transition-colors disabled:opacity-50"
              title="Record voice message"
            >
              <Mic className="w-5 h-5 text-neutral-600" />
            </button>

            {/* Text Input */}
            <div className="flex-1 flex items-center gap-2 bg-neutral-100 rounded-full px-4 py-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendText()}
                placeholder="Type a message..."
                disabled={isSending}
                className="chat-input flex-1 bg-transparent border-0 outline-0 focus:outline-0 focus:ring-0 focus:border-0 text-neutral-900 placeholder:text-neutral-500 text-sm"
                style={{ outline: 'none', boxShadow: 'none', border: 'none' }}
              />
            </div>

            {/* Send Button */}
            <button
              onClick={handleSendText}
              disabled={!inputText.trim() || isSending}
              className="p-2.5 rounded-full bg-primary-500 hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? (
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Send className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
