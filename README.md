# AutoFix AI Agent 🚗🔧

[![Codacy Badge](https://app.codacy.com/project/badge/Grade/015ef0454d934117aabd7c3f0f178383)](https://app.codacy.com?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)

An intelligent automotive parts compatibility and diagnostic assistant powered by **Sanity CMS**, **Groq LLM (Llama 3)**, and a **Next.js** frontend.

---

## 🌟 Key Features

- **Automated Compatibility Verification:** Uses structured content from Sanity to cross-check vehicle specs against auto part inventories.
- **Natural Language Diagnostics:** Ultra-low latency reasoning via Groq LLM API to interpret customer automotive issues.
- **Strict Data Validation:** High-integrity request schema validation powered by Zod and TypeScript.
- **Observability & Diagnostics:** Structured JSON error logging and dedicated system health endpoint (`/api/health`).
- **Container Isolation:** Native support for isolated, reproducible deployments via **Docker Compose** and **Dev Containers**.
- **Enterprise-ready CI/CD Pipeline:** Fully automated type checking, linting, security vulnerability audits, and test suites.

---

## 🏗️ Architecture

```text
├── schemaTypes/          # Sanity Studio content schemas (Part, Vehicle, Category)
├── sanity.config.ts      # Sanity Studio CMS configuration
├── agent.test.js         # Automated regression & logic validation test suite
├── Dockerfile            # Production multi-stage container definition
├── docker-compose.yml    # Isolated local multi-container orchestration
├── .devcontainer/        # VS Code Dev Container cloud environment config
└── web/                  # Next.js web application
    ├── src/app/api/chat/ # Secure server route interacting with Groq & Sanity
    │   └── route.test.js # Integration test suite for real chat schema & endpoints
    ├── src/app/api/health# Dedicated system health & uptime monitoring route
    ├── src/lib/          # Modular utilities (chatSchema, structured logger)
    └── src/components/   # Reactive chat user interface
🚀 Quickstart & Setup
1. Clone the repository
code
Bash
git clone https://github.com/abdulrahman-maslmany/sanity-autofix-agent.git
cd sanity-autofix-agent
2. One-Command Setup
Install all root and web dependencies automatically with a single command:
code
Bash
npm run setup
3. Environment Configuration
Copy the template and configure your environment variables:
code
Bash
cp .env.example .env.local
(Ensure GROQ_API_KEY and Sanity project credentials are populated).
4. Running Locally
Development Mode:
code
Bash
# Run Sanity Studio (available at http://localhost:3333)
npm run dev

# Run Next.js Chat Frontend (available at http://localhost:3000)
npm --prefix web run dev
Containerized Mode (Docker Compose):
code
Bash
docker compose up --build
🧪 Testing & Code Quality
The repository enforces enterprise-grade verification running locally and on every GitHub push/PR:
code
Bash
# Run automated test suites (9 passing assertions across 2 test suites)
npm test

# Run code coverage check
npm run test:coverage

# Run static TypeScript type check
npm run typecheck

# Run ESLint quality checks
npm run lint

# Run code format verification
npm run format:check

# Run production build
npm run build
📄 Documentation & Contributing
CHANGELOG.md: Detailed release notes and version history.
CONTRIBUTING.md: Guidelines for branching, conventional commits, and pull requests.
📄 License
MIT License
