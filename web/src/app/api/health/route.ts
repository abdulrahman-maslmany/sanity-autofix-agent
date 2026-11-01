import { NextResponse } from 'next/server'

export function getHealthData() {
  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'sanity-autofix-agent'
  }
}

export async function GET() {
  const data = getHealthData()
  return NextResponse.json(data, { status: 200 })
}
