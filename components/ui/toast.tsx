'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastType = 'success' | 'error' | 'info'

type ToastMessage = {
  id: number
  type: ToastType
  message: string
}

type ToastListener = (toast: ToastMessage) => void

const listeners = new Set<ToastListener>()

let toastId = 0

function publish(type: ToastType, message: string) {
  const nextToast = {
    id: ++toastId,
    type,
    message,
  }

  listeners.forEach((listener) => listener(nextToast))
}

export const toast = {
  success(message: string) {
    publish('success', message)
  },
  error(message: string) {
    publish('error', message)
  },
  info(message: string) {
    publish('info', message)
  },
}

export function ToastProvider() {
  const [items, setItems] = useState<ToastMessage[]>([])

  useEffect(() => {
    const listener: ToastListener = (nextToast) => {
      setItems((current) => [...current, nextToast].slice(-4))

      window.setTimeout(() => {
        setItems((current) =>
          current.filter((item) => item.id !== nextToast.id),
        )
      }, 4500)
    }

    listeners.add(listener)

    return () => {
      listeners.delete(listener)
    }
  }, [])

  if (items.length === 0) return null

  return (
    <div className="fixed right-4 top-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6">
      {items.map((item) => {
        const Icon =
          item.type === 'success'
            ? CheckCircle2
            : item.type === 'error'
              ? XCircle
              : Info

        return (
          <div
            key={item.id}
            role="status"
            className={cn(
              'flex items-start gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-lg',
              item.type === 'success' && 'border-green-200',
              item.type === 'error' && 'border-destructive/30',
              item.type === 'info' && 'border-primary/25',
            )}
          >
            <Icon
              className={cn(
                'mt-0.5 size-5 shrink-0',
                item.type === 'success' && 'text-green-600',
                item.type === 'error' && 'text-destructive',
                item.type === 'info' && 'text-primary',
              )}
            />
            <p className="min-w-0 flex-1 text-sm leading-5">{item.message}</p>
            <button
              type="button"
              onClick={() =>
                setItems((current) =>
                  current.filter((toastItem) => toastItem.id !== item.id),
                )
              }
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Dismiss notification"
            >
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
