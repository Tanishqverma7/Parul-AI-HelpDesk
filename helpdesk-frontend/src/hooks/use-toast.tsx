"use client"

import * as React from "react"

interface Toast {
  id: string
  title?: string
  description?: string
  variant?: "default" | "destructive"
}

interface ToastContextType {
  toasts: Toast[]
  toast: (options: { title?: string; description?: string; variant?: "default" | "destructive" }) => void
}

const ToastContext = React.createContext<ToastContextType>({
  toasts: [],
  toast: () => {},
})

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  const toast = React.useCallback((options: { title?: string; description?: string; variant?: "default" | "destructive" }) => {
    const id = Math.random().toString(36).substring(7)
    setToasts((prev) => [...prev, { id, ...options }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 5000)
  }, [])

  return React.createElement(ToastContext.Provider, { value: { toasts, toast } }, children)
}

export function useToast() {
  return React.useContext(ToastContext)
}
