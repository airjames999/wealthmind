import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIProvider, AIMessage, AICompletionOptions, AIStreamChunk } from '../types';

export class GeminiProvider implements AIProvider {
  name = 'gemini';
  private client: GoogleGenerativeAI;
  private defaultModel: string;

  constructor(apiKey: string, model = 'gemini-1.5-pro') {
    this.client = new GoogleGenerativeAI(apiKey);
    this.defaultModel = model;
  }

  async complete(messages: AIMessage[], options: AICompletionOptions = {}): Promise<string> {
    const { temperature = 0.7, maxTokens = 4096, systemPrompt } = options;
    const model = this.client.getGenerativeModel({
      model: options.model || this.defaultModel,
      systemInstruction: systemPrompt,
      generationConfig: { temperature, maxOutputTokens: maxTokens },
    });

    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1];
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage.content);
    return result.response.text();
  }

  async stream(
    messages: AIMessage[],
    options: AICompletionOptions = {},
    onChunk?: (chunk: AIStreamChunk) => void,
  ): Promise<string> {
    const { temperature = 0.7, maxTokens = 4096, systemPrompt } = options;
    const model = this.client.getGenerativeModel({
      model: options.model || this.defaultModel,
      systemInstruction: systemPrompt,
      generationConfig: { temperature, maxOutputTokens: maxTokens },
    });

    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1];
    const chat = model.startChat({ history });
    const result = await chat.sendMessageStream(lastMessage.content);

    let fullContent = '';
    for await (const chunk of result.stream) {
      const text = chunk.text();
      fullContent += text;
      onChunk?.({ content: text, done: false });
    }

    onChunk?.({ content: '', done: true });
    return fullContent;
  }
}
