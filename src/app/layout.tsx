import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Absolute Bottle Job',
  description: 'Self-hosted wine cellar tracker',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  )
}
