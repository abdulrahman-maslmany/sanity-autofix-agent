import path from 'node:path'
import type {NextConfig} from 'next'
import {withSentryConfig} from '@sentry/nextjs/config'

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
}

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG || 'techguidepro-dg',
  project: process.env.SENTRY_PROJECT || 'sanity-autofix-agent',
  silent: !process.env.CI,
})
