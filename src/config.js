/**
 * Configuration loader with validation
 */

import { z } from 'zod';
import 'dotenv/config';

const configSchema = z.object({
  mimo: z.object({
    apiKey: z.string().min(1),
    baseUrl: z.string().url(),
    modelPrimary: z.string(),
    modelFast: z.string(),
  }),
  fallback: z.object({
    anthropicKey: z.string().optional(),
    openaiKey: z.string().optional(),
    openrouterKey: z.string().optional(),
  }),
  pipeline: z.object({
    maxConcurrent: z.number().min(1).max(20),
    logLevel: z.enum(['debug', 'info', 'warn', 'error']),
  }),
  budget: z.object({
    dailyBudget: z.number(),
  }),
  agents: z.object({
    architectTemp: z.number().min(0).max(1),
    coderTemp: z.number().min(0).max(1),
    reviewerTemp: z.number().min(0).max(1),
    testerTemp: z.number().min(0).max(1),
    deployerTemp: z.number().min(0).max(1),
  }),
});

export const config = configSchema.parse({
  mimo: {
    apiKey: process.env.MIMO_API_KEY || 'demo-key',
    baseUrl: process.env.MIMO_BASE_URL || 'https://api.xiaomimimo.com/v1',
    modelPrimary: process.env.MIMO_MODEL_PRIMARY || 'mimo-v2.5-pro',
    modelFast: process.env.MIMO_MODEL_FAST || 'mimo-v2.5-flash',
  },
  fallback: {
    anthropicKey: process.env.ANTHROPIC_API_KEY,
    openaiKey: process.env.OPENAI_API_KEY,
    openrouterKey: process.env.OPENROUTER_API_KEY,
  },
  pipeline: {
    maxConcurrent: parseInt(process.env.MAX_CONCURRENT_AGENTS || '5'),
    logLevel: process.env.LOG_LEVEL || 'info',
  },
  budget: {
    dailyBudget: parseInt(process.env.TOKEN_BUDGET_DAILY || '5000000'),
  },
  agents: {
    architectTemp: parseFloat(process.env.ARCHITECT_TEMPERATURE || '0.3'),
    coderTemp: parseFloat(process.env.CODER_TEMPERATURE || '0.2'),
    reviewerTemp: parseFloat(process.env.REVIEWER_TEMPERATURE || '0.1'),
    testerTemp: parseFloat(process.env.TESTER_TEMPERATURE || '0.4'),
    deployerTemp: parseFloat(process.env.DEPLOYER_TEMPERATURE || '0.2'),
  },
});
