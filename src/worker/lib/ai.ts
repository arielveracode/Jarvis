import { Env, ChatMessage, AiResponse, NeuronCost } from '../types';

const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const NEURONS_PER_M_INPUT = 9091;
const NEURONS_PER_M_OUTPUT = 27273;

function extractText(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return '';
  const r = raw as Record<string, unknown>;

  // Standard Cloudflare Workers AI format
  if (typeof r.response === 'string' && r.response.trim()) {
    return stripThinkBlocks(r.response);
  }

  // OpenAI-compatible choices format
  const choices = r.choices as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(choices) && choices.length > 0) {
    const msg = choices[0]?.message as Record<string, unknown> | undefined;
    const content = msg?.content ?? choices[0]?.text;
    if (typeof content === 'string' && content.trim()) return content.trim();
  }

  // Other common field names
  for (const field of ['text', 'result', 'output', 'content', 'answer']) {
    const val = r[field];
    if (typeof val === 'string' && val.trim()) return stripThinkBlocks(val);
  }

  return '';
}

function stripThinkBlocks(text: string): string {
  // Remove <think>...</think> reasoning blocks (GLM and similar models)
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<think>[\s\S]*$/gi, '').trim();
}

export function calculateNeurons(inputTokens: number, outputTokens: number): NeuronCost {
  const input_neurons = (inputTokens * NEURONS_PER_M_INPUT) / 1_000_000;
  const output_neurons = (outputTokens * NEURONS_PER_M_OUTPUT) / 1_000_000;
  return {
    input_neurons,
    output_neurons,
    total: input_neurons + output_neurons,
  };
}

export function estimateInputTokens(text: string): number {
  return Math.ceil(text.length / 3.5);
}

export async function runInference(
  ai: Ai,
  messages: ChatMessage[],
  maxTokens: number = 400,
): Promise<{ text: string; neurons: NeuronCost; usage: { input: number; output: number } }> {
  const rawResponse = await ai.run(MODEL, {
    messages,
    max_tokens: maxTokens,
  }) as unknown;

  const text = extractText(rawResponse);

  let inputTokens: number;
  let outputTokens: number;
  const response = rawResponse as AiResponse;

  if (response.usage) {
    inputTokens = response.usage.prompt_tokens;
    outputTokens = response.usage.completion_tokens;
  } else {
    const inputText = messages.map(m => m.content).join(' ');
    inputTokens = estimateInputTokens(inputText);
    outputTokens = estimateInputTokens(text);
  }

  const neurons = calculateNeurons(inputTokens, outputTokens);

  return {
    text,
    neurons,
    usage: { input: inputTokens, output: outputTokens },
  };
}

export function buildSystemPrompt(memories: string[]): string {
  let prompt = `Eres JARVIS, asistente personal inteligente. Personalidad inspirada en el JARVIS de Iron Man: formal, inteligente, sereno, eficiente. Humor sutil cuando sea apropiado. Responde siempre en español, de forma concisa. No simules emociones. Admitís limitaciones con elegancia.`;

  if (memories.length > 0) {
    prompt += `\n\nMemoria persistente:\n${memories.map(m => `- ${m}`).join('\n')}`;
  }

  return prompt;
}
