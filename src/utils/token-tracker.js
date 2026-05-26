/**
 * Token Usage Tracker — Analytics and budget management
 */

export class TokenTracker {
  constructor() {
    this.records = [];
    this.byAgent = {};
    this.byProvider = {};
    this.byModel = {};
    this.dailyBudget = 5_000_000;
    this.totalConsumed = 0;
  }

  record(agentName, usage, provider = 'mimo', model = 'mimo-v2.5-pro') {
    const entry = {
      agent: agentName,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens,
      totalTokens: usage.totalTokens,
      provider,
      model,
      timestamp: new Date().toISOString(),
    };

    this.records.push(entry);
    this.totalConsumed += usage.totalTokens;

    // Aggregate by agent
    if (!this.byAgent[agentName]) {
      this.byAgent[agentName] = { calls: 0, tokens: 0, prompt: 0, completion: 0 };
    }
    this.byAgent[agentName].calls++;
    this.byAgent[agentName].tokens += usage.totalTokens;
    this.byAgent[agentName].prompt += usage.promptTokens;
    this.byAgent[agentName].completion += usage.completionTokens;

    // Aggregate by provider
    if (!this.byProvider[provider]) {
      this.byProvider[provider] = { calls: 0, tokens: 0 };
    }
    this.byProvider[provider].calls++;
    this.byProvider[provider].tokens += usage.totalTokens;

    // Aggregate by model
    if (!this.byModel[model]) {
      this.byModel[model] = { calls: 0, tokens: 0 };
    }
    this.byModel[model].calls++;
    this.byModel[model].tokens += usage.totalTokens;
  }

  getSummary() {
    return `Total: ${this.totalConsumed.toLocaleString()} tokens | Budget remaining: ${(this.dailyBudget - this.totalConsumed).toLocaleString()} | Agents: ${Object.keys(this.byAgent).length}`;
  }

  getAll() {
    return {
      totalConsumed: this.totalConsumed,
      dailyBudget: this.dailyBudget,
      budgetRemaining: this.dailyBudget - this.totalConsumed,
      byAgent: { ...this.byAgent },
      byProvider: { ...this.byProvider },
      byModel: { ...this.byModel },
      recordCount: this.records.length,
    };
  }

  isOverBudget() {
    return this.totalConsumed >= this.dailyBudget;
  }
}
