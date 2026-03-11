"use client"

import { useToast } from "@/hooks/use-toast"

export function Toaster() {
    const { toasts } = useToast()

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`px-4 py-3 rounded-lg shadow-lg border animate-in slide-in-from-bottom-2 ${toast.variant === "destructive"
                            ? "bg-destructive text-destructive-foreground"
                            : "bg-background"
                        }`}
                >
                    {toast.title && <div className="font-semibold">{toast.title}</div>}
                    {toast.description && <div className="text-sm opacity-90">{toast.description}</div>}
                </div>
            ))}
        </div>
    )
}