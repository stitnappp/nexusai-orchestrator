/**
 * Core LLM Client with provider cascade
 * Priority: MiMo → Anthropic → OpenAI → OpenRouter
 */

import OpenAI from 'openai';
import { logger } from '../utils/logger.js';

export class LLMClient {
  constructor(config) {
    this.config = config;
    this.clients = this._initClients();
    this.callCount = 0;
    this.tokenUsage = { prompt: 0, completion: 0, total: 0 };
  }

  _initClients() {
    const clients = [];

    // Primary: MiMo
    clients.push({
      name: 'mimo',
      client: new OpenAI({
        apiKey: this.config.mimo.apiKey,
        baseURL: this.config.mimo.baseUrl,
      }),
      model: this.config.mimo.modelPrimary,
      fastModel: this.config.mimo.modelFast,
    });

    // Fallback: Anthropic via OpenAI SDK compat
    if (this.config.fallback.anthropicKey) {
      clients.push({
        name: 'anthropic',
        client: new OpenAI({
          apiKey: this.config.fallback.anthropicKey,
          baseURL: 'https://api.anthropic.com/v1',
        }),
        model: 'claude-sonnet-4-20250514',
        fastModel: 'claude-3-5-haiku-20241022',
      });
    }

    // Fallback: OpenAI
    if (this.config.fallback.openaiKey) {
      clients.push({
        name: 'openai',
        client: new OpenAI({ apiKey: this.config.fallback.openaiKey }),
        model: 'gpt-4o',
        fastModel: 'gpt-4o-mini',
      });
    }

    return clients;
  }

  /**
   * Chat completion with automatic cascade on failure
   */
  async chat(messages, options = {}) {
    const {
      temperature = 0.3,
      maxTokens = 4096,
      fast = false,
      json = false,
    } = options;

    const errors = [];

    for (const provider of this.clients) {
      try {
        const model = fast ? provider.fastModel : provider.model;
        logger.debug(`📡 Calling ${provider.name}/${model}`);

        const startTime = Date.now();
        const response = await provider.client.chat.completions.create({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          ...(json && { response_format: { type: 'json_object' } }),
        });

        const latency = Date.now() - startTime;
        const usage = response.usage;

        this.callCount++;
        this.tokenUsage.prompt += usage?.prompt_tokens || 0;
        this.tokenUsage.completion += usage?.completion_tokens || 0;
        this.tokenUsage.total += usage?.total_tokens || 0;

        logger.info(
          `✅ ${provider.name}/${model} — ${usage?.total_tokens || '?'} tokens — ${latency}ms`
        );

        return {
          content: response.choices[0].message.content,
          usage: {
            promptTokens: usage?.prompt_tokens || 0,
            completionTokens: usage?.completion_tokens || 0,
            totalTokens: usage?.total_tokens || 0,
          },
          provider: provider.name,
          model,
          latency,
        };
      } catch (err) {
        errors.push({ provider: provider.name, error: err.message });
        logger.warn(`⚠️ ${provider.name} failed: ${err.message}, trying next...`);

        // Only cascade on 429/5xx/timeout
        if (err.status && err.status < 500 && err.status !== 429) {
          throw err; // Client error, don't retry
        }
      }
    }

    throw new Error(
      `All providers failed:\n${errors.map((e) => `  ${e.provider}: ${e.error}`).join('\n')}`
    );
  }

  getStats() {
    return {
      calls: this.callCount,
      usage: { ...this.tokenUsage },
      providers: this.clients.map((c) => c.name),
    };
  }
}
