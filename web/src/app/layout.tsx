import type {Metadata} from 'next'
import {Geist, Geist_Mono} from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'AutoFix AI Agent | Automotive Diagnostics & Parts Compatibility',
  description:
    'Intelligent AI-powered automotive diagnostic assistant combining Groq LPU (Llama 3) with Sanity Headless CMS for real-time OBD-II troubleshooting, VIN decoding, and verified parts matching.',
  keywords: [
    'Automotive AI',
    'OBD-II Diagnostics',
    'Parts Compatibility',
    'Groq Llama 3',
    'Sanity CMS',
    'Next.js 14',
    'VIN Decoder',
  ],
  authors: [{name: 'Abdulrahman Maslmany'}],
  openGraph: {
    title: 'AutoFix AI Agent | Intelligent Diagnostics Engine',
    description:
      'Ultra-low-latency automotive troubleshooting and real-time structured inventory verification.',
    url: 'https://sanity-autofix-agent.vercel.app',
    siteName: 'AutoFix AI Agent',
    type: 'website',
  },
}

export default function RootLayout({children}: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
