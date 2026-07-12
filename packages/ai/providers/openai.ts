import OpenAI from 'openai';
import type { AIProvider, AIMessage, AICompletionOptions, AIStreamChunk } from '../types';

export class OpenAIProvider implements AIProvider {
  name = 'openai';
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey: string, model = 'gpt-4o', baseUrl?: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: baseUrl,
    });
    this.defaultModel = model;
  }

  private toOpenAIMessages(messages: AIMessage[], systemPrompt?: string) {
    const result: OpenAI.Chat.ChatCompletionMessageParam[] = [];
    if (systemPrompt) {
      result.push({ role: 'system', content: systemPrompt });
    }
    messages
      .filter((m) => m.role !== 'system')
      .forEach((m) => {
        result.push({ role: m.role as 'user' | 'assistant', content: m.content });
      });
    return result;
  }

  async complete(messages: AIMessage[], options: AICompletionOptions = {}): Promise<string> {
    const { temperature = 0.7, maxTokens = 4096, systemPrompt } = options;

    const response = await this.client.chat.completions.create({
      model: options.model || this.defaultModel,
      messages: this.toOpenAIMessages(messages, systemPrompt),
      temperature,
      max_tokens: maxTokens,
    });

    return response.choices[0]?.message?.content || '';
  }

  async stream(
    messages: AIMessage[],
    options: AICompletionOptions = {},
    onChunk?: (chunk: AIStreamChunk) => void,
  ): Promise<string> {
    const { temperature = 0.7, maxTokens = 4096, systemPrompt } = options;
    let fullContent = '';

    const stream = await this.client.chat.completions.create({
      model: options.model || this.defaultModel,
      messages: this.toOpenAIMessages(messages, systemPrompt),
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || '';
      if (text) {
        fullContent += text;
        onChunk?.({ content: text, done: false });
      }
    }

    onChunk?.({ content: '', done: true });
    return fullContent;
  }
}
