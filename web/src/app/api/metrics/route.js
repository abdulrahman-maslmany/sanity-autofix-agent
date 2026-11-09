export function getSystemMetrics() {
  const memoryUsage = process.memoryUsage();
  return {
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    system: {
      heapTotalMB: Math.max(1, Math.round(memoryUsage.heapTotal / 1024 / 1024)),
      heapUsedMB: Math.max(1, Math.round(memoryUsage.heapUsed / 1024 / 1024)),
      rssMB: Math.max(1, Math.round(memoryUsage.rss / 1024 / 1024)),
    },
    performance: {
      status: 'OPTIMAL',
      latencyTargetMs: 250,
    },
  };
}

export async function GET() {
  return Response.json(getSystemMetrics(), { status: 200 });
}
