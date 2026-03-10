'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/lib/types';

interface UseChatOptions {
  sessionId?: string;
  onMessage?: (message: ChatMessage) => void;
  onError?: (error: string) => void;
}

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
}

export function useChat(options: UseChatOptions = {}): UseChatReturn {
  const { sessionId: providedSessionId, onMessage, onError } = options;
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const sessionIdRef = useRef<string>(
    providedSessionId || (typeof window !== 'undefined' 
      ? sessionStorage.getItem('chatSessionId') || generateSessionId()
      : '')
  );

  // Save session ID to sessionStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && sessionIdRef.current) {
      sessionStorage.setItem('chatSessionId', sessionIdRef.current);
    }
  }, []);

  const addMessage = useCallback((message: ChatMessage) => {
    setMessages(prev => [...prev, message]);
    onMessage?.(message);
  }, [onMessage]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    setError(null);
    setIsLoading(true);

    // Add user message immediately
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: content.trim(),
      sender: 'user',
      timestamp: new Date(),
    };
    addMessage(userMessage);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          message: content.trim(),
          type: 'text',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      // Add bot response
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        content: data.response || 'Sorry, I could not process your request.',
        sender: 'bot',
        timestamp: new Date(),
        options: data.options,
      };
      addMessage(botMessage);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
      
      // Add error message as bot response
      const errorMessageObj: ChatMessage = {
        id: `error-${Date.now()}`,
        content: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
      };
      addMessage(errorMessageObj);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, addMessage, onError]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
	
  };
}

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}
