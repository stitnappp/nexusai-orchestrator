/**
 * Coder Agent — Production code generation
 */

import { BaseAgent } from './base-agent.js';

export class CoderAgent extends BaseAgent {
  constructor(llm, temperature) {
    super(llm, temperature);
    this.systemPrompt = `You are the Coder Agent in a multi-agent development system.

Your role:
- Generate production-ready, well-structured code
- Follow the architecture designed by the Architect Agent
- Implement proper error handling, input validation, and logging
- Write clean, documented code with TypeScript/Node.js conventions
- Include all imports, types, and configuration

Standards:
- Use ES modules (import/export)
- Zod for input validation
- Structured error handling (try/catch with meaningful messages)
- Async/await for all asynchronous operations
- JSDoc comments for all public functions
- Environment variables for all configuration

Output: Complete, runnable code files with clear file path headers.`;
  }

  _buildPrompt(task, context) {
    let prompt = super._buildPrompt(task, context);
    prompt += `\n## Requirements
- Generate COMPLETE, RUNNABLE code (no placeholders)
- Include all imports and dependencies
- Add error handling for all external calls
- Use environment variables for secrets
- Output each file with its path as a header (## path/to/file.js)`;
    return prompt;
  }
}
