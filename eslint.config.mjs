import studioConfig from "@sanity/eslint-config-studio";

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      ".sanity/**",
      "web/**",
      "agent.test.js",
    ],
  },
  ...(Array.isArray(studioConfig) ? studioConfig : [studioConfig]),
];
