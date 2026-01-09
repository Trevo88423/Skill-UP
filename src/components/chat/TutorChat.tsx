'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat, Message } from '@/hooks/useChat';
import { useProgressStore } from '@/stores/progressStore';
import { getSkillById } from '@/lib/constants/skills';

interface TutorChatProps {
  skillId?: string;
  skillName?: string;
  objectiveName?: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorChat({ skillId, skillName, objectiveName, isOpen, onClose }: TutorChatProps) {
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceIndex, setSelectedVoiceIndex] = useState<number>(-1);
  const [showVoiceSelect, setShowVoiceSelect] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [completedObjective, setCompletedObjective] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const completeObjective = useProgressStore(state => state.completeObjective);

  // Handle mastery demonstrated
  const handleMasteryDemonstrated = useCallback((objectiveName: string) => {
    if (!skillId) return;

    const skill = getSkillById(skillId);
    if (!skill) return;

    // Find the objective index
    const objectiveIndex = skill.objectives.findIndex(obj => obj === objectiveName);
    if (objectiveIndex === -1) return;

    // Mark objective complete in progress store
    completeObjective(skillId, objectiveIndex);

    // Show celebration
    setCompletedObjective(objectiveName);
    setShowCelebration(true);

    // Auto-hide celebration after 4 seconds
    setTimeout(() => {
      setShowCelebration(false);
    }, 4000);
  }, [skillId, completeObjective]);

  // Load available voices and restore saved preference
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      // Filter to English voices only
      const englishVoices = voices.filter(v => v.lang.startsWith('en'));
      setAvailableVoices(englishVoices);

      if (englishVoices.length > 0 && selectedVoiceIndex === -1) {
        // Try to restore saved voice preference
        const savedVoiceName = localStorage.getItem('tutor-voice');
        if (savedVoiceName) {
          const savedIdx = englishVoices.findIndex(v => v.name === savedVoiceName);
          if (savedIdx !== -1) {
            setSelectedVoiceIndex(savedIdx);
            return;
          }
        }

        // Try to find a good default voice
        const preferredPatterns = [
          /Microsoft.*Natural/i,
          /Google.*UK/i,
          /Google.*US/i,
          /Samantha/i,
          /Daniel/i,
        ];
        for (const pattern of preferredPatterns) {
          const idx = englishVoices.findIndex(v => pattern.test(v.name));
          if (idx !== -1) {
            setSelectedVoiceIndex(idx);
            return;
          }
        }
        // Fallback to first voice
        setSelectedVoiceIndex(0);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const { messages, isLoading, error, sendMessage, startConversation } = useChat({
    skillName,
    objectiveName,
    mode: 'explain',
    onMasteryDemonstrated: handleMasteryDemonstrated,
  });

  // Strip markdown formatting for cleaner speech
  const cleanTextForSpeech = (text: string): string => {
    return text
      // Remove bold/italic markers
      .replace(/\*\*\*/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/___/g, '')
      .replace(/__/g, '')
      .replace(/_/g, ' ')
      // Remove headers
      .replace(/#{1,6}\s/g, '')
      // Remove bullet points
      .replace(/^[\s]*[-•]\s/gm, '')
      .replace(/^[\s]*\d+\.\s/gm, '')
      // Remove code blocks
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      // Remove links but keep text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      // Clean up extra whitespace
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  // Text-to-speech function
  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const cleanText = cleanTextForSpeech(text);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 0.95; // Slightly slower for clarity
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // Use the selected voice from our voice list
      if (availableVoices.length > 0 && selectedVoiceIndex >= 0) {
        utterance.voice = availableVoices[selectedVoiceIndex];
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  }, [availableVoices, selectedVoiceIndex]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Auto-speak new assistant messages
  useEffect(() => {
    if (autoSpeak && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant') {
        speak(lastMessage.content);
      }
    }
  }, [messages, autoSpeak, speak]);

  // Start with a greeting if no messages and modal just opened
  useEffect(() => {
    if (isOpen && messages.length === 0 && skillName) {
      const greeting = objectiveName
        ? `I'm ready to learn about "${objectiveName}" in the ${skillName} skill. Can you help me understand this?`
        : `I'm starting to learn about ${skillName}. Where should I begin?`;
      startConversation(greeting);
    }
  }, [isOpen, messages.length, skillName, objectiveName, startConversation]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Close voice selector when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (showVoiceSelect) {
        const target = e.target as HTMLElement;
        if (!target.closest('[data-voice-selector]')) {
          setShowVoiceSelect(false);
        }
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showVoiceSelect]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      stopSpeaking();
      sendMessage(input);
      setInput('');
    }
  };

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  const quickActions = [
    { label: 'Explain again', prompt: 'Can you explain that in a different way?' },
    { label: 'Give example', prompt: 'Can you give me a practical example?' },
    { label: 'Quiz me', prompt: 'Test my understanding with a question.' },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="chat-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
      />

      {/* Modal */}
      <motion.div
        key="chat-modal"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed inset-4 md:inset-10 lg:inset-20 z-50 flex items-center justify-center"
      >
        <div className="w-full h-full max-w-4xl max-h-[800px] bg-[var(--bg-panel)] rounded-2xl border border-[var(--border)] shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--bg-card)]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] flex items-center justify-center text-[var(--bg-dark)] text-xl font-bold shadow-lg">
                AI
              </div>
              <div>
                <div className="font-cinzel font-semibold text-lg text-[var(--gold)]">
                  Accounting Tutor
                </div>
                {skillName && (
                  <div className="text-sm text-[var(--text-dim)]">
                    Learning: {skillName}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Voice selector */}
              <div className="relative" data-voice-selector>
                <button
                  onClick={() => setShowVoiceSelect(!showVoiceSelect)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-[var(--bg-card)] text-[var(--text-dim)] border border-[var(--border)] hover:border-[var(--gold-dark)] transition-colors"
                  title="Select voice"
                >
                  🎙️ Voice
                </button>
                {showVoiceSelect && (
                  <div className="absolute top-full right-0 mt-2 w-64 max-h-60 overflow-y-auto bg-[var(--bg-panel)] border border-[var(--border)] rounded-lg shadow-xl z-50">
                    {availableVoices.map((voice, index) => (
                      <button
                        key={`voice-${index}`}
                        onClick={() => {
                          setSelectedVoiceIndex(index);
                          setShowVoiceSelect(false);
                          localStorage.setItem('tutor-voice', voice.name);
                        }}
                        className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                          selectedVoiceIndex === index
                            ? 'bg-[var(--gold)]/20 text-[var(--gold)]'
                            : 'text-[var(--text-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--text)]'
                        }`}
                      >
                        <div className="font-medium truncate">{voice.name}</div>
                        <div className="text-xs opacity-60">{voice.lang}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Auto-speak toggle */}
              <button
                onClick={() => setAutoSpeak(!autoSpeak)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  autoSpeak
                    ? 'bg-[var(--gold)]/20 text-[var(--gold)] border border-[var(--gold)]/30'
                    : 'bg-[var(--bg-card)] text-[var(--text-dim)] border border-[var(--border)]'
                }`}
                title={autoSpeak ? 'Auto-speak enabled' : 'Auto-speak disabled'}
              >
                {autoSpeak ? '🔊' : '🔇'} Auto
              </button>

              {/* Speaking indicator / stop button */}
              {isSpeaking && (
                <button
                  onClick={stopSpeaking}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-[var(--red)]/20 text-[var(--text)] border border-[var(--red)]/30 hover:bg-[var(--red)]/30 transition-colors"
                >
                  ⏹ Stop
                </button>
              )}

              {/* Close button */}
              <button
                onClick={handleClose}
                className="w-10 h-10 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--gold-dark)] transition-colors flex items-center justify-center text-xl"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onSpeak={() => speak(message.content)}
                  isSpeaking={isSpeaking}
                />
              ))}
            </AnimatePresence>

            {/* Loading indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 text-[var(--text-dim)]"
              >
                <div className="flex gap-1">
                  <span className="w-2.5 h-2.5 bg-[var(--gold)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2.5 h-2.5 bg-[var(--gold)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2.5 h-2.5 bg-[var(--gold)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span>Thinking...</span>
              </motion.div>
            )}

            {/* Error message */}
            {error && (
              <div className="p-4 rounded-xl bg-[rgba(139,61,61,0.2)] border border-[var(--red)] text-[var(--text)]">
                {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length > 0 && !isLoading && (
            <div className="px-6 py-3 flex gap-2 border-t border-[var(--border)] overflow-x-auto">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => {
                    stopSpeaking();
                    sendMessage(action.prompt);
                  }}
                  className="shrink-0 px-4 py-2 text-sm rounded-full border border-[var(--border)] text-[var(--text-dim)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-6 border-t border-[var(--border)] bg-[var(--bg-card)]">
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                disabled={isLoading}
                className="flex-1 bg-[var(--bg-panel)] border border-[var(--border)] rounded-xl px-5 py-3 text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--gold)] focus:outline-none transition-colors disabled:opacity-50"
              />
              <motion.button
                type="submit"
                disabled={isLoading || !input.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-[var(--bg-dark)] font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                Send
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>

      {/* Mastery Celebration Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            key="celebration"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none"
          >
            <div className="bg-[var(--bg-panel)] border-2 border-[var(--gold)] rounded-2xl p-8 shadow-2xl text-center max-w-md mx-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ duration: 0.5 }}
                className="text-6xl mb-4"
              >
                🏆
              </motion.div>
              <h3 className="font-cinzel text-2xl text-[var(--gold)] mb-2">
                Objective Complete!
              </h3>
              <p className="text-[var(--text)] mb-4">
                You&apos;ve mastered: <span className="font-semibold text-[var(--gold)]">{completedObjective}</span>
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-[var(--text-dim)]">
                <span className="text-[var(--gold)]">+XP</span>
                <span>Progress saved</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}

function MessageBubble({ message, onSpeak, isSpeaking }: { message: Message; onSpeak: () => void; isSpeaking: boolean }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`
          max-w-[80%] rounded-2xl px-5 py-4
          ${isUser
            ? 'bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-[var(--bg-dark)]'
            : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text)]'
          }
        `}
      >
        <div className="whitespace-pre-wrap leading-relaxed text-[15px]">
          {message.content}
        </div>

        {/* Speak button for assistant messages */}
        {!isUser && (
          <button
            onClick={onSpeak}
            disabled={isSpeaking}
            className="mt-3 text-xs text-[var(--text-dim)] hover:text-[var(--gold)] transition-colors disabled:opacity-50"
          >
            🔊 Read aloud
          </button>
        )}
      </div>
    </motion.div>
  );
}
