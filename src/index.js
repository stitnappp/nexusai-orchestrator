/**
 * NexusAI Orchestrator — Main Entry Point
 * Multi-Agent AI Orchestration Platform powered by MiMo
 */

import { Orchestrator } from './agents/orchestrator.js';
import { Pipeline } from './core/pipeline.js';
import { TokenTracker } from './utils/token-tracker.js';
import { logger } from './utils/logger.js';
import { config } from './config.js';

async function main() {
  logger.info('🧠 NexusAI Orchestrator v2.4.0 starting...');
  logger.info(`📡 Model: ${config.mimo.modelPrimary} @ ${config.mimo.baseUrl}`);

  const tracker = new TokenTracker();
  const orchestrator = new Orchestrator({ tracker, config });
  const pipeline = new Pipeline({ orchestrator, tracker });

  // Example: Run a full development pipeline
  const task = process.argv.includes('--task')
    ? process.argv[process.argv.indexOf('--task') + 1]
    : 'Build a REST API with JWT auth, rate limiting, and PostgreSQL integration';

  logger.info(`📋 Task: ${task}`);

  const result = await pipeline.execute({
    task,
    agents: ['architect', 'coder', 'reviewer', 'tester'],
    maxTokens: config.budget.dailyBudget,
  });

  logger.info('✅ Pipeline complete');
  logger.info(`📊 Token usage: ${tracker.getSummary()}`);

  console.log('\n📊 Final Report:');
  console.log(JSON.stringify(result.report, null, 2));
}

main().catch((err) => {
  logger.error('Fatal error:', err);
  process.exit(1);
});
