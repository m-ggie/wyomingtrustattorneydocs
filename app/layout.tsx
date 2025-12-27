import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Wyoming Trust Attorney - Client Portal Documentation',
  description: 'Technical documentation for the Wyoming Trust Attorney Client Portal',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
