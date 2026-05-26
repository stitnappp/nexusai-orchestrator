/**
 * Agent Orchestrator — Manages agent lifecycle and execution
 */

import { ArchitectAgent } from './architect.js';
import { CoderAgent } from './coder.js';
import { ReviewerAgent } from './reviewer.js';
import { TesterAgent } from './tester.js';
import { LLMClient } from '../core/llm-client.js';
import { logger } from '../utils/logger.js';

export class Orchestrator {
  constructor({ tracker, config }) {
    this.tracker = tracker;
    this.config = config;
    this.llm = new LLMClient(config);
    this.agents = this._initAgents();
    this.runHistory = [];
  }

  _initAgents() {
    return {
      architect: new ArchitectAgent(this.llm, this.config.agents.architectTemp),
      coder: new CoderAgent(this.llm, this.config.agents.coderTemp),
      reviewer: new ReviewerAgent(this.llm, this.config.agents.reviewerTemp),
      tester: new TesterAgent(this.llm, this.config.agents.testerTemp),
    };
  }

  async runAgent(name, { task, context }) {
    const agent = this.agents[name];
    if (!agent) throw new Error(`Unknown agent: ${name}`);

    logger.info(`🤖 Running ${name} agent...`);
    const startTime = Date.now();

    try {
      const result = await agent.execute(task, context);
      const elapsed = Date.now() - startTime;

      const record = {
        agent: name,
        tokens: result.usage.totalTokens,
        elapsed,
        success: true,
        timestamp: new Date().toISOString(),
      };
      this.runHistory.push(record);

      logger.info(`✅ ${name} complete — ${result.usage.totalTokens} tokens — ${elapsed}ms`);
      return result;
    } catch (err) {
      const record = {
        agent: name,
        error: err.message,
        elapsed: Date.now() - startTime,
        success: false,
        timestamp: new Date().toISOString(),
      };
      this.runHistory.push(record);
      throw err;
    }
  }

  getHistory() {
    return this.runHistory;
  }

  getStats() {
    return {
      llm: this.llm.getStats(),
      runs: this.runHistory.length,
      successful: this.runHistory.filter((r) => r.success).length,
      failed: this.runHistory.filter((r) => !r.success).length,
      totalTokens: this.runHistory.reduce((sum, r) => sum + (r.tokens || 0), 0),
    };
  }
}
