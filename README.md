<div align="center">

# 🚗 AutoFix AI Agent

### Intelligent Automotive Diagnostics & Parts Compatibility Engine

[![Tests Status](https://img.shields.io/badge/tests-42%20passed%20%7C%200%20failed-brightgreen?style=flat-square&logo=node.js&logoColor=white)](#-testing--code-quality-suite)
[![Test Suites](https://img.shields.io/badge/suites-12%20passed-blue?style=flat-square)](#-testing--code-quality-suite)
[![Speed](https://img.shields.io/badge/test%20duration-819ms-success?style=flat-square&logo=speedtest&logoColor=white)](#-testing--code-quality-suite)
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
  An AI-powered automotive diagnostic assistant combining <b>Groq LPU inference (Llama 3)</b> with <b>Sanity Headless CMS</b> structured inventory data to perform low-latency vehicle troubleshooting, automated quotation, and real-time part compatibility verification.
</p>

</div>

---

## 🧠 System Architecture & Workflow

The agent orchestrates real-time conversational diagnostics, deterministic diagnostic verification, and live catalog retrieval using a decoupled multi-tier architecture:

```text
               [ User Client / Web UI ]
                          │
                          ▼
             [ Next.js API Gateway ]
          (Zod Schema & Sliding Window Rate Limiter)
                          │
     ┌────────────────────┴────────────────────────┐
     ▼                                             ▼
[ Groq LPU Engine ]                       [ Sanity Headless CMS ]
(Llama 3 Natural Language Reasoning)      (GROQ Layer: Parts, Specs & VIN)
     │                                             │
     └────────────────────┬────────────────────────┘
                          ▼
  [ Automotive OBD-II Diagnostics & Repair Quotation Engine ]
                          │
                          ▼
      [ Contextual Response & Verified Compatibility ]
🌟 Key Engineering Features
🔬 Automotive OBD-II Trouble Code Diagnostics: Robust parser and fault analyzer supporting Powertrain (P), Body (B), Chassis (C), and Network (U) standard DTCs, accurately distinguishing critical non-driveable misfires (e.g., P0300) from non-critical sensor faults.
🔢 Automotive VIN Decoder & Modulo-11 Checksum Verification: Standard-compliant North American/ISO VIN engine with check-digit validation, illegal character filters (I, O, Q), and vehicle metadata extraction.
💵 Repair Quotation & Billing Engine: Deterministic calculation module computing accurate parts subtotals, labor costs, pre-tax promotional discounts, and regional sales tax rules with strict negative-number safety guards.
🛡️ Security Sliding Window Rate Limiter: Production-grade in-memory rate-limiting layer preventing DDoS and token exhaustion across independent client sessions without state cross-leakage.
⚡ Sanity CMS Automotive Data Access Layer: High-performance parameterized GROQ query builders resolving exact vehicle compatibility filters with robust fallback and injection-sanitizing handlers.
⚡ Ultra-Low Latency LLM Reasoning: Integrates Groq LPU API (Meta Llama 3) to interpret unstructured automotive failure symptoms with sub-second response times.
🛡️ Strict Runtime Type Safety: Enforces end-to-end data contracts using Zod schemas and TypeScript across all REST endpoints and agent state lifecycles.
🩺 Full Observability & Health Checks: Implements dedicated diagnostic health probes (/api/health) and structured JSON error transports for zero-downtime reliability tracking.
🐳 Containerization & Dev Containers: Completely reproducible local environments powered by Docker Compose and cloud-ready VS Code Dev Containers.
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
    ├── src/lib/              # Business logic (OBD-II, VIN, Billing, Rate Limiter, Logger)
    └── src/components/       # Reactive chat interface components
🧪 Testing & Code Quality Suite
The project enforces exhaustive automated testing across all automotive calculations, security barriers, and CMS data access layers:
Bash
# Run all automated test suites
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
📊 Automated Test Execution Summary
Text
✔ 12 test suites passed
✔ 42 total tests passed (0 failed, 0 cancelled, 0 skipped)
✔ Execution duration: ~819 ms
#	Test Suite	Scope & Coverage	Status
1	AutoFix Core Business Logic & Query Builders	GROQ filter generation, prompt sanitization, severity flags	✅ Passed
2	Sanity Content Schema Structure & Validation	Catalog attribute requirements, vehicle model constraints	✅ Passed
3	Chat API Route Failure & Boundary Testing	422 payload rejections, empty payloads, 500 mapping	✅ Passed
4	Production Chat Schema & Validation Testing	Zod safeParse boundary tests & Structured Logger JSON schema	✅ Passed
5	GET /api/health Endpoint Integration Suite	Healthy status confirmation & degraded credential states	✅ Passed
6	Next.js Chat UI State & Interaction Flow	User prompt append, disabled states during streaming	✅ Passed
7	Structured Logger Transport & Serialization	Valid JSON level/timestamp output, Error object metadata	✅ Passed
8	Automotive OBD-II Trouble Code Diagnostics	Powertrain/Body/Chassis/Network DTCs, critical misfire checks	✅ Passed
9	Repair Quotation & Billing Engine	Subtotal, labor, pre-tax discounts, negative price guards	✅ Passed
10	Security Sliding Window Rate Limiter	Client isolation, capacity limit breaches, storage resets	✅ Passed
11	Automotive VIN Decoder & Checksum Verification	Modulo-11 algorithm, prohibited char guards (I, O, Q)	✅ Passed
12	Sanity CMS Automotive Data Access Layer	Vehicle matching query returns, empty array guards	✅ Passed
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
🤝 Contributing & Guidelines
CHANGELOG.md: Detailed version history and release logs.
CONTRIBUTING.md: Guidelines for branching conventions and pull request submissions.
📄 License
This project is open-source and distributed under the MIT License.
Code
```
