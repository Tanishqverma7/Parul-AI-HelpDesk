'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FAQ_CATEGORIES, type FAQ, type FAQInput } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface FAQFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FAQInput) => Promise<void>;
  faq?: FAQ | null;
  isLoading?: boolean;
}

export function FAQForm({ open, onOpenChange, onSubmit, faq, isLoading }: FAQFormProps) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('General');

  // Populate form when editing
  useEffect(() => {
    if (faq) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuestion(faq.question);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswer(faq.answer);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCategory(faq.category || 'General');
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuestion('');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswer('');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCategory('General');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faq, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim() || !answer.trim()) return;

    await onSubmit({
      question: question.trim(),
      answer: answer.trim(),
      category,
    });

    // Reset form
    setQuestion('');
    setAnswer('');
    setCategory('General');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {faq ? 'Edit FAQ' : 'Add New FAQ'}
          </DialogTitle>
          <DialogDescription>
            {faq ? 'Update the FAQ details below' : 'Fill in the details to add a new FAQ'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="question">Question</Label>
            <Input
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter the question"
              disabled={isLoading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="answer">Answer</Label>
            <Textarea
              id="answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter the answer"
              rows={4}
              disabled={isLoading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={setCategory} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {FAQ_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !question.trim() || !answer.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {faq ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                faq ? 'Update FAQ' : 'Add FAQ'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
