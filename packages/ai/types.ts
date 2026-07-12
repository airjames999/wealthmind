export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AICompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  systemPrompt?: string;
}

export interface AIStreamChunk {
  content: string;
  done: boolean;
}

export interface AIProvider {
  name: string;
  complete(messages: AIMessage[], options?: AICompletionOptions): Promise<string>;
  stream(
    messages: AIMessage[],
    options?: AICompletionOptions,
    onChunk?: (chunk: AIStreamChunk) => void,
  ): Promise<string>;
}

export interface AIConfig {
  provider: 'claude' | 'openai' | 'gemini' | 'zhipu' | 'custom';
  apiKey: string;
  model?: string;
  baseUrl?: string;
  temperature?: number;
}
