"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ToastProps {
    title?: string
    description?: string
    variant?: "default" | "destructive"
}

export function Toast({ title, description, variant = "default" }: ToastProps) {
    return (
        <div
            className={cn(
                "px-4 py-3 rounded-lg shadow-lg border",
                variant === "destructive"
                    ? "bg-destructive text-destructive-foreground"
                    : "bg-background"
            )}
        >
            {title && <div className="font-semibold">{title}</div>}
            {description && <div className="text-sm opacity-90">{description}</div>}
        </div>
    )
}