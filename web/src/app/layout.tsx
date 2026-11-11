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
  title: 'CarMechanic AI (AutoFix) | Vehicle Diagnostics & Repair Assistant',
  description:
    'Turnkey AI automotive diagnostic assistant for repair shops and car owners. Provides instant OBD-II fault code troubleshooting, mechanical repair guides, VIN decoding, and verified OEM spare parts matching.',
  keywords: [
    'Car Repair AI',
    'Automotive Diagnostics',
    'OBD-II Fault Codes',
    'Mechanic Assistant',
    'Auto Parts Compatibility',
    'VIN Decoder',
    'Sanity CMS',
    'Vehicle Maintenance',
  ],
  authors: [{ name: 'TechGuidePro' }],
  openGraph: {
    title: 'CarMechanic AI - Smart Vehicle Diagnostics & Parts Engine',
    description: 'Instant AI-powered OBD-II troubleshooting, repair guides, and OEM parts matching for modern automotive repair shops.',
    url: 'https://sanity-autofix-agent.vercel.app',
    siteName: 'CarMechanic AI',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CarMechanic AI - Automotive Diagnostic Assistant',
    description: 'AI-driven mechanical troubleshooting and verified OEM parts matching.',
  },
}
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
