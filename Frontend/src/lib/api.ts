// API Utilities for HelpDesk Chatbot

import type { FAQ, FAQInput, ChatRequest, ChatResponse, AdminLoginRequest, AdminSetupRequest, AuthResponse } from './types';

// Backend API URL - configurable via environment variable
const getApiUrl = (): string => {
  if (typeof window !== 'undefined') {
    // Client-side: use relative URLs to our API routes
    return '/api';
  }
  // Server-side: use the backend URL directly
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
};

// Generic fetch wrapper with error handling
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getApiUrl();
  const url = `${baseUrl}${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  // Add auth token if available (client-side only)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('adminToken');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ============ Chat API ============

export async function sendMessage(data: ChatRequest): Promise<ChatResponse> {
  return fetchApi<ChatResponse>('/chat', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ============ FAQ API ============

export async function getFAQs(): Promise<FAQ[]> {
  return fetchApi<FAQ[]>('/faq');
}

export async function addFAQ(data: FAQInput): Promise<FAQ> {
  return fetchApi<FAQ>('/faq', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateFAQ(id: string, data: Partial<FAQInput>): Promise<FAQ> {
  return fetchApi<FAQ>(`/faq/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteFAQ(id: string): Promise<{ message: string }> {
  return fetchApi<{ message: string }>(`/faq/${id}`, {
    method: 'DELETE',
  });
}

// ============ Auth API ============

export async function adminLogin(data: AdminLoginRequest): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/admin/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function adminSetup(data: AdminSetupRequest): Promise<AuthResponse> {
  return fetchApi<AuthResponse>('/admin/setup', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ============ Helper Functions ============

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('adminToken');
}

export function logoutAdmin(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('adminToken');
  }
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return generateSessionId();
  
  let sessionId = sessionStorage.getItem('chatSessionId');
  if (!sessionId) {
    sessionId = generateSessionId();
    sessionStorage.setItem('chatSessionId', sessionId);
  }
  return sessionId;
}
