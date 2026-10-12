import type { Metadata } from 'next'
import { Fraunces, Plus_Jakarta_Sans, Space_Mono } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['700', '900'],
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['500', '600', '700'],
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '700'],
})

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
      className={`${fraunces.variable} ${jakarta.variable} ${spaceMono.variable}`}
      suppressHydrationWarning
    >
      <body style={{ fontFamily: 'var(--font-sans)' }} className="antialiased">
        {children}
      </body>
    </html>
  )
}
