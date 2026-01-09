'use client';

import { useState, useCallback } from 'react';
import { useUserStore } from '@/stores/userStore';
import { ACCOUNTING_TUTOR_PROMPT, LEARNING_MODES, LearningMode } from '@/lib/prompts/tutor';
import { INDUSTRY_LABELS } from '@/types';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  masteryDemonstrated?: boolean;
}

interface UseChatOptions {
  skillName?: string;
  objectiveName?: string;
  mode?: LearningMode;
  onMasteryDemonstrated?: (objectiveName: string) => void;
}

export function useChat(options: UseChatOptions = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userContext = useUserStore(state => state.userContext);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    setError(null);
    setIsLoading(true);

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      // Build system prompt with optional mode instruction
      let systemPrompt = ACCOUNTING_TUTOR_PROMPT;
      if (options.mode && LEARNING_MODES[options.mode]) {
        systemPrompt += `\n\n## Current Mode\n${LEARNING_MODES[options.mode]}`;
      }

      // Prepare request
      const requestBody = {
        messages: [...messages, userMessage].map(m => ({
          role: m.role,
          content: m.content,
        })),
        systemPrompt,
        userContext: userContext ? {
          displayName: userContext.displayName,
          role: userContext.role,
          businessName: userContext.business?.name,
          businessIndustry: userContext.business?.industry
            ? INDUSTRY_LABELS[userContext.business.industry]
            : undefined,
          currentSkill: options.skillName,
          currentObjective: options.objectiveName,
        } : undefined,
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response');
      }

      const data = await response.json();

      // Add assistant message
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
        masteryDemonstrated: data.masteryDemonstrated,
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Trigger mastery callback if demonstrated
      if (data.masteryDemonstrated && data.currentObjective && options.onMasteryDemonstrated) {
        options.onMasteryDemonstrated(data.currentObjective);
      }

    } catch (err) {
      console.error('Chat error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, [messages, userContext, options.skillName, options.objectiveName, options.mode]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  const startConversation = useCallback(async (initialPrompt: string) => {
    setMessages([]);
    await sendMessage(initialPrompt);
  }, [sendMessage]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    startConversation,
  };
}
