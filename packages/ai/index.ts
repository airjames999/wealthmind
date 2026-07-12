import type { AIProvider, AIConfig } from './types';
import { ClaudeProvider } from './providers/claude';
import { OpenAIProvider } from './providers/openai';
import { GeminiProvider } from './providers/gemini';
import { ZhipuProvider } from './providers/zhipu';

export function createAIProvider(config: AIConfig): AIProvider {
  switch (config.provider) {
    case 'claude':
      return new ClaudeProvider(config.apiKey, config.model);
    case 'openai':
      return new OpenAIProvider(config.apiKey, config.model, config.baseUrl);
    case 'gemini':
      return new GeminiProvider(config.apiKey, config.model);
    case 'zhipu':
      return new ZhipuProvider(config.apiKey, config.model);
    case 'custom':
      return new OpenAIProvider(config.apiKey, config.model, config.baseUrl);
    default:
      throw new Error(`Unknown AI provider: ${config.provider}`);
  }
}

export { ClaudeProvider } from './providers/claude';
export { OpenAIProvider } from './providers/openai';
export { GeminiProvider } from './providers/gemini';
export { ZhipuProvider } from './providers/zhipu';
export * from './types';
export * from './prompts/system';
