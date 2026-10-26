# AutoFix AI Agent 🚗🔧

[![Codacy Badge](https://app.codacy.com/project/badge/Grade/015ef0454d934117aabd7c3f0f178383)](https://app.codacy.com?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)

An intelligent automotive parts compatibility and diagnostic assistant powered by **Sanity CMS**, **Groq LLM (Llama 3)**, and a **Next.js** frontend.

---

## 🌟 Key Features

- **Automated Compatibility Verification:** Uses structured content from Sanity to cross-check vehicle specs against auto part inventories.
- **Natural Language Diagnostics:** Fast reasoning via Groq LLM API to interpret customer automotive issues.
- **Strict Data Validation:** High-integrity schema checks with Zod and TypeScript.
- **Enterprise-ready CI/CD Pipeline:** Automated linting, static type verification, unit test runner, and production builds.

---

## 🏗️ Architecture

```text
├── schemaTypes/          # Sanity Studio content schemas (Part, Vehicle, Category)
├── sanity.config.ts      # Sanity Studio configuration
├── agent.test.js         # Automated regression and input validation test suite
└── web/                  # Next.js chat application
    ├── src/app/api/chat/ # Secure server route interacting with Groq & Sanity
    ├── src/app/api/health# System health check endpoint
    └── src/components/   # Chat user interface
