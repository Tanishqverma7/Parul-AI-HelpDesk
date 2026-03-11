"use client"

import { cn } from "@/lib/utils"
import { Bot, User } from "lucide-react"
import type { ChatMessage } from "@/lib/types"

interface MessageBubbleProps {
  message: ChatMessage
  onOptionClick?: (option: string) => void
}

export function MessageBubble({ message, onOptionClick }: MessageBubbleProps) {
  const isUser = message.sender === "user"

  // Handle options that might be strings or objects
  const getOptionText = (option: string | { label: string; value: string }) => {
    if (typeof option === "string") return option
    return option.label || option.value
  }

  const getOptionValue = (option: string | { label: string; value: string }) => {
    if (typeof option === "string") return option
    return option.value || option.label
  }

  return (
    <div
      className={cn(
        "flex gap-3 max-w-[85%] animate-in slide-in-from-bottom-2 duration-300",
        isUser ? "ml-auto flex-row-reverse" : "mr-auto"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-gradient-to-br from-blue-500 to-purple-600 text-white"
        )}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Message Content */}
      <div className={cn("flex flex-col gap-2", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "px-4 py-2.5 rounded-2xl shadow-sm",
            isUser
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-card border rounded-bl-sm"
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* Quick Reply Options */}
        {message.options && message.options.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {message.options.map((option, index) => (
              <button
                key={index}
                onClick={() => onOptionClick?.(getOptionValue(option))}
                className="px-3 py-1.5 text-xs bg-secondary hover:bg-secondary/80 rounded-full border transition-colors"
              >
                {getOptionText(option)}
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-muted-foreground">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  )
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}