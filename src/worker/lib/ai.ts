import { Env, ChatMessage, AiResponse, NeuronCost } from '../types';

const MODEL = '@cf/zai-org/glm-4.7-flash';
const NEURONS_PER_M_INPUT = 5500;
const NEURONS_PER_M_OUTPUT = 36400;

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
  maxTokens: number = 1024,
): Promise<{ text: string; neurons: NeuronCost; usage: { input: number; output: number } }> {
  const response = await ai.run(MODEL, {
    messages,
    max_tokens: maxTokens,
  }) as unknown as AiResponse;

  const text = response.response || '';

  let inputTokens: number;
  let outputTokens: number;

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
