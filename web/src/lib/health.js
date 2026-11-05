export function getHealthStatus(env = process.env) {
  const hasGroqKey = Boolean(
    env.GROQ_API_KEY && env.GROQ_API_KEY.trim().length > 0,
  );
  const hasSanityProject = Boolean(
    env.NEXT_PUBLIC_SANITY_PROJECT_ID || env.SANITY_STUDIO_PROJECT_ID,
  );

  const isHealthy = hasGroqKey || hasSanityProject;

  return {
    status: isHealthy ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: "sanity-autofix-agent",
    dependencies: {
      groqApiConfigured: hasGroqKey,
      sanityProjectConfigured: hasSanityProject,
    },
  };
}
