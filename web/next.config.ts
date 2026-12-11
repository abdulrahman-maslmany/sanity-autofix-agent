import path from 'node:path';
import type { NextConfig } from 'next';
import * as SentryNextjs from '@sentry/nextjs';

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
};

const withSentry =
  typeof SentryNextjs.withSentryConfig === 'function'
    ? SentryNextjs.withSentryConfig
    : (cfg: NextConfig) => cfg;

export default withSentry(nextConfig, {
  org: process.env.SENTRY_ORG || 'techguidepro-dg',
  project: process.env.SENTRY_PROJECT || 'sanity-autofix-agent',
  silent: !process.env.CI,
});