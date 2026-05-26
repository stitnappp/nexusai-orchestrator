/**
 * Base Agent — Abstract class for all agents
 */

export class BaseAgent {
  constructor(llm, temperature = 0.3) {
    this.llm = llm;
    this.temperature = temperature;
    this.systemPrompt = 'You are a helpful AI assistant.';
  }

  async execute(task, context = {}) {
    const messages = [
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: this._buildPrompt(task, context) },
    ];

    const response = await this.llm.chat(messages, {
      temperature: this.temperature,
      maxTokens: 8192,
    });

    return {
      output: response.content,
      usage: response.usage,
      provider: response.provider,
      model: response.model,
      latency: response.latency,
    };
  }

  _buildPrompt(task, context) {
    let prompt = `## Task\n${task}\n`;

    if (context && Object.keys(context).length > 0) {
      prompt += `\n## Context\n`;
      for (const [key, value] of Object.entries(context)) {
        if (value) prompt += `### ${key}\n${value}\n`;
      }
    }

    return prompt;
  }
}
