// Types for HelpDesk Chatbot

// FAQ Types
export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  createdAt: string;
  updatedAt?: string;
}

export interface FAQInput {
  question: string;
  answer: string;
  category?: string;
}

// Chat Types
export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  options?: string[];
}

export interface ChatRequest {
  sessionId: string;
  message: string;
  type?: 'text';
}

export interface ChatResponse {
  response: string;
  options?: string[];
}

// Auth Types
export interface AdminLoginRequest {
  username: string;
  password: string;
}

export interface AdminSetupRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// FAQ Categories
export const FAQ_CATEGORIES = [
  'Admissions',
  'Academics',
  'Fees & Scholarships',
  'Campus Facilities',
  'Placements',
  'Student Services',
  'Events & Activities',
  'Contact Information',
  'General',
] as const;

export type FAQCategory = typeof FAQ_CATEGORIES[number];

// Quick Reply Suggestions
export const QUICK_REPLIES = [
  'How to apply for admission?',
  'What are the fee details?',
  'Hostel facilities available?',
  'Contact information',
  'Placement records',
  'Scholarship options',
  'Exam schedule',
  'Library timings',
] as const;
