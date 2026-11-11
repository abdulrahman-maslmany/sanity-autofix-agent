// web/src/app/layout.tsx
import type {Metadata} from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CarMechanic AI (AutoFix) | Vehicle Diagnostics & Repair Assistant',
  description:
    'Intelligent AI-powered automotive diagnostic assistant combining Groq LPU with Sanity Headless CMS for real-time OBD-II troubleshooting, VIN decoding, and verified parts matching.',
  keywords: [
    'Car Repair AI',
    'Automotive Diagnostics',
    'OBD-II Fault Codes',
    'Mechanic Assistant',
    'Auto Parts Compatibility',
    'VIN Decoder',
  ],
  authors: [{name: 'Abdulrahman Maslmany'}],
  openGraph: {
    title: 'CarMechanic AI | Vehicle Diagnostics & Repair Assistant',
    description:
      'Intelligent AI-powered automotive diagnostic assistant for real-time OBD-II troubleshooting and parts matching.',
    url: 'https://sanity-autofix-agent.vercel.app',
    siteName: 'CarMechanic AI',
  },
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