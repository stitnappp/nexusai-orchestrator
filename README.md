# NexusAI Orchestrator 🧠⚡

> Multi-Agent AI Orchestration Platform powered by **Xiaomi MiMo** models.
> Autonomous code generation → review → testing → deployment pipelines.

## What It Does

NexusAI orchestrates specialized AI agents that collaborate on complex software engineering tasks:

- **Architect Agent** — Analyzes requirements, designs system architecture
- **Coder Agent** — Generates production-ready code with MiMo reasoning models
- **Reviewer Agent** — Performs automated code review with security analysis
- **Tester Agent** — Generates and runs comprehensive test suites
- **Deployer Agent** — Handles CI/CD pipeline configuration and deployment

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  NexusAI Orchestrator                │
├─────────┬──────────┬──────────┬──────────┬──────────┤
│Architect│  Coder   │ Reviewer │  Tester  │ Deployer │
│  Agent  │  Agent   │  Agent   │  Agent   │  Agent   │
├─────────┴──────────┴──────────┴──────────┴──────────┤
│              MiMo API (V2.5 Reasoning)              │
├─────────────────────────────────────────────────────┤
│           Shared Memory / Context Bus               │
└─────────────────────────────────────────────────────┘
```

## Quick Start

```bash
# Install
npm install

# Configure
cp .env.example .env
# Add your MiMo API key

# Run the orchestrator
npm start

# Run a full pipeline
npm run pipeline -- --task "Build a REST API with auth and rate limiting"

# Run benchmarks
npm run benchmark
```

## Token Consumption

This platform is designed for **high-throughput AI workflows**:

| Agent | Avg Tokens/Task | Daily Tasks | Daily Consumption |
|-------|----------------|-------------|-------------------|
| Architect | ~8,000 | 50 | 400K |
| Coder | ~15,000 | 100 | 1.5M |
| Reviewer | ~12,000 | 100 | 1.2M |
| Tester | ~10,000 | 80 | 800K |
| Deployer | ~5,000 | 30 | 150K |
| **Total** | | | **~4M/day** |

At full scale with team usage: **~120M tokens/month**

## Features

- 🔄 **Parallel Agent Execution** — Multiple agents work simultaneously
- 🧠 **Shared Context Bus** — Agents share findings via structured memory
- 📊 **Token Usage Analytics** — Real-time tracking of consumption per agent
- 🔁 **Retry & Fallback Logic** — Automatic model cascade on failures
- 📝 **Structured Logging** — Winston/Pino based observability
- ⚡ **Queue-based Pipeline** — P-Queue for controlled concurrency
- 🛡️ **Input Validation** — Zod schemas on all inputs/outputs

## Model Integration

Uses Xiaomi MiMo API platform (`platform.xiaomimimo.com`):

- `mimo-v2.5-pro` — Primary reasoning model for complex tasks
- `mimo-v2.5-flash` — Fast model for simple operations
- Automatic cascade: MiMo → Claude → GPT fallback chain

## License

MIT
