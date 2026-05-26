/**
 * Benchmark — Token consumption profiling across agent types
 * Run: npm run benchmark
 */

import { LLMClient } from './llm-client.js';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

const BENCHMARK_TASKS = [
  {
    agent: 'architect',
    prompt: 'Design a microservice architecture for an e-commerce platform with 10K RPM, including auth, catalog, cart, payment, and notification services.',
  },
  {
    agent: 'coder',
    prompt: 'Implement a rate limiter middleware using sliding window algorithm with Redis backend. Include TypeScript types and Express.js integration.',
  },
  {
    agent: 'reviewer',
    prompt: 'Review this authentication flow: JWT tokens stored in httpOnly cookies, refresh token rotation every 15 min, bcrypt password hashing with 12 rounds, rate limiting on login endpoint (5 attempts/15min).',
  },
  {
    agent: 'tester',
    prompt: 'Generate comprehensive tests for a file upload service that handles: size validation (max 10MB), MIME type checking, virus scanning integration, S3 upload with progress tracking, and thumbnail generation.',
  },
  {
    agent: 'coder',
    prompt: 'Build a real-time notification system using Server-Sent Events with: channel subscriptions, message persistence in PostgreSQL, delivery acknowledgment, and automatic reconnection handling.',
  },
];

async function runBenchmark() {
  const llm = new LLMClient(config);
  const results = [];

  console.log('🧠 NexusAI Benchmark — Token Consumption Profile');
  console.log('═'.repeat(60));

  for (const task of BENCHMARK_TASKS) {
    console.log(`\n🔄 Running: ${task.agent} — ${task.prompt.slice(0, 60)}...`);
    const start = Date.now();

    try {
      const response = await llm.chat(
        [
          { role: 'system', content: `You are the ${task.agent} agent.` },
          { role: 'user', content: task.prompt },
        ],
        { temperature: 0.3, maxTokens: 4096 }
      );

      const elapsed = Date.now() - start;
      results.push({
        agent: task.agent,
        promptTokens: response.usage.promptTokens,
        completionTokens: response.usage.completionTokens,
        totalTokens: response.usage.totalTokens,
        latency: `${elapsed}ms`,
        provider: response.provider,
      });

      console.log(`   ✅ ${response.usage.totalTokens} tokens (${elapsed}ms)`);
    } catch (err) {
      console.log(`   ❌ Error: ${err.message}`);
      results.push({ agent: task.agent, error: err.message });
    }
  }

  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('📊 Benchmark Results:\n');

  const successful = results.filter((r) => !r.error);
  const totalTokens = successful.reduce((sum, r) => sum + r.totalTokens, 0);
  const avgTokens = Math.round(totalTokens / successful.length);

  console.log(`Total tokens consumed: ${totalTokens.toLocaleString()}`);
  console.log(`Average per task: ${avgTokens.toLocaleString()}`);
  console.log(`Estimated daily (100 tasks): ${(avgTokens * 100).toLocaleString()}`);
  console.log(`Estimated monthly: ${(avgTokens * 100 * 30).toLocaleString()}`);

  console.log('\nPer agent breakdown:');
  for (const r of successful) {
    console.log(`  ${r.agent}: ${r.totalTokens} tokens (${r.provider})`);
  }

  const stats = llm.getStats();
  console.log(`\nLLM Client Stats: ${stats.calls} calls, ${stats.usage.total} total tokens`);
  console.log(`Providers available: ${stats.providers.join(', ')}`);
}

runBenchmark().catch(console.error);
