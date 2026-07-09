'use client'

import { Suspense, useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

function LoadingBarContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)

  // Complete progress on pathname/searchParams change
  useEffect(() => {
    if (visible) {
      setProgress(100)
      const timer = setTimeout(() => {
        setVisible(false)
        setProgress(0)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [pathname, searchParams])

  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href) return

      // Ignore external links, mailto, tel, hash links, target="_blank", modified clicks
      if (
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('#') ||
        anchor.getAttribute('target') === '_blank' ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      // Ignore if href is same as current pathname + search params
      const currentUrl = window.location.pathname + window.location.search
      if (href === currentUrl) return

      // Start loading animation
      setVisible(true)
      setProgress(10)
    }

    document.addEventListener('click', handleAnchorClick)

    return () => {
      document.removeEventListener('click', handleAnchorClick)
    }
  }, [visible])

  // Progress bar animation step
  useEffect(() => {
    if (!visible) return

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        const step = prev < 50 ? 10 : prev < 70 ? 5 : 2
        return prev + step
      })
    }, 150)

    return () => clearInterval(timer)
  }, [visible])

  if (!visible) return null

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-primary transition-all duration-300 ease-out shadow-[0_1px_8px_rgba(212,175,55,0.4)]"
      style={{
        width: `${progress}%`,
      }}
    />
  )
}

export function LoadingBar() {
  return (
    <Suspense fallback={null}>
      <LoadingBarContent />
    </Suspense>
  )
}
