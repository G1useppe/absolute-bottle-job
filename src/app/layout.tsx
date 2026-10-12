import type React from 'react'
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Absolute Bottle Job | Cellar Club',
  description: 'Self-hosted wine cellar tracker',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={
        {
          '--font-display': "'Fraunces', Georgia, serif",
          '--font-sans': "'Plus Jakarta Sans', system-ui, sans-serif",
          '--font-mono': "'Space Mono', monospace",
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700..900&family=Plus+Jakarta+Sans:wght@500..700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: 'var(--font-sans)' }} className="antialiased">
        {children}
      </body>
    </html>
  )
}
