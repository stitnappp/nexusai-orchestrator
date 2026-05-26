/**
 * Pipeline — Orchestrates multi-agent workflows
 */

import PQueue from 'p-queue';
import { logger } from '../utils/logger.js';

export class Pipeline {
  constructor({ orchestrator, tracker }) {
    this.orchestrator = orchestrator;
    this.tracker = tracker;
    this.queue = new PQueue({ concurrency: 3 });
  }

  /**
   * Execute a full development pipeline
   */
  async execute({ task, agents, maxTokens }) {
    logger.info(`🚀 Pipeline starting: ${agents.length} agents`);
    const startTime = Date.now();
    const results = {};

    // Phase 1: Architecture (sequential — needed by others)
    if (agents.includes('architect')) {
      logger.info('📐 Phase 1: Architecture Design');
      results.architect = await this.orchestrator.runAgent('architect', {
        task,
        context: {},
      });
      this.tracker.record('architect', results.architect.usage);
    }

    // Phase 2: Code Generation (parallel with review prep)
    const phase2 = [];
    if (agents.includes('coder')) {
      phase2.push(
        this.queue.add(async () => {
          logger.info('💻 Phase 2a: Code Generation');
          results.coder = await this.orchestrator.runAgent('coder', {
            task,
            context: { architecture: results.architect?.output },
          });
          this.tracker.record('coder', results.coder.usage);
        })
      );
    }

    if (agents.includes('reviewer')) {
      phase2.push(
        this.queue.add(async () => {
          logger.info('🔍 Phase 2b: Security Review (pre-gen patterns)');
          results.reviewerPrep = await this.orchestrator.runAgent('reviewer', {
            task: `Prepare review checklist for: ${task}`,
            context: { architecture: results.architect?.output, mode: 'prep' },
          });
          this.tracker.record('reviewer', results.reviewerPrep.usage);
        })
      );
    }

    await Promise.all(phase2);

    // Phase 3: Testing
    if (agents.includes('tester') && results.coder) {
      logger.info('🧪 Phase 3: Test Generation & Execution');
      results.tester = await this.orchestrator.runAgent('tester', {
        task: `Generate comprehensive tests for the following code:\n${results.coder.output}`,
        context: {
          architecture: results.architect?.output,
          code: results.coder.output,
        },
      });
      this.tracker.record('tester', results.tester.usage);
    }

    // Phase 4: Final Review
    if (agents.includes('reviewer') && results.coder) {
      logger.info('🔍 Phase 4: Full Code Review');
      results.reviewer = await this.orchestrator.runAgent('reviewer', {
        task: `Review the following code for quality, security, and best practices:\n${results.coder.output}`,
        context: {
          architecture: results.architect?.output,
          code: results.coder.output,
          tests: results.tester?.output,
        },
      });
      this.tracker.record('reviewer', results.reviewer.usage);
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const summary = this.tracker.getSummary();

    logger.info(`✅ Pipeline complete in ${elapsed}s`);
    logger.info(`📊 ${summary}`);

    return {
      results,
      report: {
        task,
        elapsed: `${elapsed}s`,
        agentsRun: Object.keys(results),
        tokenUsage: this.tracker.getAll(),
        summary,
      },
    };
  }
}
