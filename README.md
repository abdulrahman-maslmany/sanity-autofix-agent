<div align="center">

# 🚗 AutoFix AI Agent

### Intelligent Automotive Diagnostics & Parts Compatibility Engine

[![DeepSource Active Issues](https://app.deepsource.com/gh/abdulrahman-maslmany/sanity-autofix-agent.svg/?label=active+issues&show_trend=true&token=XCEAbyCTQPdxuIfeNlQ1Qkrw)](https://app.deepsource.com/gh/abdulrahman-maslmany/sanity-autofix-agent/)
[![DeepSource Coverage](https://app.deepsource.com/gh/abdulrahman-maslmany/sanity-autofix-agent.svg/?label=code+coverage&show_trend=true&token=XCEAbyCTQPdxuIfeNlQ1Qkrw)](https://app.deepsource.com/gh/abdulrahman-maslmany/sanity-autofix-agent/)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/015ef0454d934117aabd7c3f0f178383)](https://app.codacy.com?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![Groq LPU](https://img.shields.io/badge/Groq-Llama_3-F55036?logo=meta)](https://groq.com/)
[![Sanity CMS](https://img.shields.io/badge/Sanity-Studio_v3-F03E2F?logo=sanity)](https://www.sanity.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

<p align="center">
  An AI-powered automotive diagnostic assistant combining <b>Groq LPU inference (Llama 3)</b> with <b>Sanity Headless CMS</b> structured inventory data to perform low-latency vehicle troubleshooting and real-time part compatibility verification.
</p>

</div>

---

## 🧠 System Architecture & Workflow

The agent orchestrates real-time conversational diagnostics and live catalog retrieval using a decoupled multi-tier architecture:

```text
  [ User Client / Web UI ]
             │
             ▼
   [ Next.js API Gateway ] ──── (Schema Validation with Zod)
             │
     ┌───────┴────────────────────────┐
     ▼                                ▼
[ Groq LPU Engine ]          [ Sanity Headless CMS ]
(Llama 3 Natural Language)   (GROQ Query: Parts & Specs)
     │                                │
     └───────┬────────────────────────┘
             ▼
   [ Contextual Diagnosis & Verified Parts Matching ]
🌟 Key Engineering Features
Ultra-Low Latency LLM Reasoning: Integrates Groq LPU API (Meta Llama 3) to interpret natural language automotive failure symptoms with millisecond response times.
Structured Content Verification: Queries vehicle specifications and part inventories directly from Sanity Headless CMS via optimized GROQ filters.
Strict Runtime Type Safety: Enforces end-to-end data validation using Zod schemas and TypeScript, preventing malformed requests and unhandled agent states.
Full Observability & Health Checks: Implements dedicated monitoring endpoints (/api/health) and structured JSON logging for automated uptime and reliability tracking.
Containerization & Dev Containers: Completely reproducible local environments powered by Docker Compose and cloud-ready VS Code Dev Containers.
Automated Quality Pipeline: Enterprise-grade CI workflows with automated TypeScript type checking, ESLint rules, DeepSource code analysis, and unit test suites.
📁 Repository Structure
Text
├── schemaTypes/              # Sanity Studio schemas (Part, Vehicle, Category)
├── sanity.config.ts          # Headless CMS configuration & plugins
├── agent.test.js             # Automated logic & regression validation suites
├── Dockerfile                # Production multi-stage container configuration
├── docker-compose.yml        # Orchestrated multi-container local stack
├── .devcontainer/            # Isolated cloud development container profile
└── web/                      # Next.js Front-End & Edge API Engine
    ├── src/app/api/chat/     # Secure chat endpoint handling Groq & Sanity data
    │   └── route.test.js     # API integration & payload schema test suites
    ├── src/app/api/health/   # System health and uptime monitoring route
    ├── src/lib/              # Utilities (Zod chatSchema, structured logger)
    └── src/components/       # Reactive chat interface components
🚀 Quickstart & Setup
1. Clone Repository
Bash
git clone https://github.com/abdulrahman-maslmany/sanity-autofix-agent.git
cd sanity-autofix-agent
2. Automated One-Command Installation
Installs root dependencies and Next.js web application packages simultaneously:
Bash
npm run setup
3. Environment Configuration
Create your local environment file:
Bash
cp .env.example .env.local
Configure your GROQ_API_KEY, SANITY_PROJECT_ID, and SANITY_DATASET inside .env.local.
4. Running the Application
Option A: Local Development
Bash
# Terminal 1: Run Sanity Studio (http://localhost:3333)
npm run dev

# Terminal 2: Run Next.js Chat Frontend (http://localhost:3000)
npm --prefix web run dev
Option B: Containerized Execution (Docker Compose)
Bash
docker compose up --build
🧪 Testing & Code Quality Suite
The project enforces automated test coverage and quality gates locally and on every GitHub pull request:
Bash
# Run automated test suites
npm test

# Run code coverage analysis
npm run test:coverage

# Static TypeScript typecheck
npm run typecheck

# Code quality & ESLint analysis
npm run lint

# Code style format verification
npm run format:check

# Production build verification
npm run build
🤝 Contributing & Guidelines
CHANGELOG.md: Detailed version history and release logs.
CONTRIBUTING.md: Guidelines for branching conventions and pull request submissions.
📄 License
This project is open-source and distributed under the MIT License.
```
