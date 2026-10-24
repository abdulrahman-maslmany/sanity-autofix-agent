# AutoFix AI Agent 🚗🔧

An intelligent automotive parts compatibility and diagnostic assistant powered by **Sanity CMS**, **Groq LLM (Llama 3)**, and a **Next.js** frontend.

## 🌟 Key Features

- **Automated Compatibility Verification:** Uses structured content from Sanity to cross-check vehicle specs against auto part inventories.
- **Natural Language Diagnostics:** Fast reasoning via Groq LLM API to interpret customer automotive issues.
- **Strict Data Validation:** High-integrity schema checks with Zod and TypeScript.
- **Enterprise-ready CI/CD Pipeline:** Automated linting, static type verification, unit test runner, and production builds.

## 🏗️ Architecture

```text
├── schemaTypes/          # Sanity Studio content schemas (Part, Vehicle, Category)
├── sanity.config.ts      # Sanity Studio configuration
├── agent.test.js         # Automated regression and input validation test suite
└── web/                  # Next.js chat application
    ├── src/app/api/chat/ # Secure server route interacting with Groq & Sanity
    └── src/components/   # Chat user interface
