import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider, AIMessage, AICompletionOptions, AIStreamChunk } from '../types';

export class ClaudeProvider implements AIProvider {
  name = 'claude';
  private client: Anthropic;
  private defaultModel: string;

  constructor(apiKey: string, model = 'claude-sonnet-4-6') {
    this.client = new Anthropic({ apiKey });
    this.defaultModel = model;
  }

  async complete(messages: AIMessage[], options: AICompletionOptions = {}): Promise<string> {
    const { temperature = 0.7, maxTokens = 4096, systemPrompt } = options;

    const anthropicMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const response = await this.client.messages.create({
      model: options.model || this.defaultModel,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: anthropicMessages,
    });

    return response.content[0].type === 'text' ? response.content[0].text : '';
  }

  async stream(
    messages: AIMessage[],
    options: AICompletionOptions = {},
    onChunk?: (chunk: AIStreamChunk) => void,
  ): Promise<string> {
    const { temperature = 0.7, maxTokens = 4096, systemPrompt } = options;

    const anthropicMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    let fullContent = '';

    const stream = await this.client.messages.create({
      model: options.model || this.defaultModel,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: anthropicMessages,
      stream: true,
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        const text = event.delta.text;
        fullContent += text;
        onChunk?.({ content: text, done: false });
      }
    }

    onChunk?.({ content: '', done: true });
    return fullContent;
  }
}
