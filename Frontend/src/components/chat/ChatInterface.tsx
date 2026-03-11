"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useChat } from '@/hooks/useChat';
import { MessageBubble } from './MessageBubble';
import { QuickReplies } from './QuickReplies';
import { TypingIndicator } from './TypingIndicator';
import { cn } from '@/lib/utils';

const WELCOME_MESSAGE = `👋 Welcome to College Helpdesk!

I'm your AI assistant, here to help you with:
• Admissions & Enrollment
• Fee Structure & Scholarships
• Campus Facilities
• Placements & Careers
• Exam Schedules & Results

How can I assist you today?`;

interface ChatInterfaceProps {
  className?: string;
}

export function ChatInterface({ className }: ChatInterfaceProps) {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // auto scroll to bottom when new messages arrive so the user doesn't have to
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      await sendMessage(input.trim());
      setInput(''); // clear input box
      
      // focus input after sending so they can keep typing
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  const handleQuickReply = async (message: string) => {
    if (!isLoading) {
      await sendMessage(message);
    }
  };

  const handleClearChat = () => {
    clearMessages();
  };

  return (
    <div className={cn('flex flex-col h-full bg-background', className)}>
      {/* Chat Messages */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4"
      >
        <div className="max-w-4xl mx-auto">
          {/* Welcome Message */}
          {messages.length === 0 && (
            <div className="flex gap-3 animate-in fade-in-0 duration-500">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center">
                🤖
              </div>
              <div className="flex-1 bg-card border rounded-2xl rounded-bl-sm p-4 shadow-sm">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {WELCOME_MESSAGE}
                </p>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onOptionClick={handleQuickReply}
              />
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center">
                  🤖
                </div>
                <div className="bg-card border rounded-2xl rounded-bl-sm shadow-sm">
                  <TypingIndicator />
                </div>
              </div>
            )}
          </div>

          {/* Scroll anchor */}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Quick Replies - Only show when no messages */}
      {messages.length === 0 && (
        <QuickReplies onSelect={handleQuickReply} disabled={isLoading} />
      )}

      {/* Input Area - Fixed at bottom */}
      <div className="sticky bottom-0 border-t bg-background p-4">
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mx-auto">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClearChat}
            title="Clear chat"
            className="flex-shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            disabled={isLoading}
            className="flex-1"
          />
          
          <Button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}