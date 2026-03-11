'use client';

import { QUICK_REPLIES } from '@/lib/types';
import { MessageSquare } from 'lucide-react';

interface QuickRepliesProps {
  onSelect: (message: string) => void;
  disabled?: boolean;
}

export function QuickReplies({ onSelect, disabled }: QuickRepliesProps) {
  return (
    <div className="p-4 border-t bg-muted/30">
      <div className="flex items-center gap-2 mb-3">
        <MessageSquare className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">Quick Questions</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {QUICK_REPLIES.map((reply, index) => (
          <button
            key={index}
            onClick={() => onSelect(reply)}
            disabled={disabled}
            className="px-3 py-1.5 text-sm bg-background hover:bg-primary hover:text-primary-foreground border rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {reply}
          </button>
        ))}
      </div>
    </div>
  );
}
