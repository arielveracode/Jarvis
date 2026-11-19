export interface Env {
  AI: Ai;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  INVITE_CODE: string;
  DAILY_NEURON_LIMIT: string;
  MAX_HISTORY_MESSAGES: string;
}

export interface UserContext {
  id: string;
  email: string;
  token: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  tokens_input: number;
  tokens_output: number;
  neurons_used: number;
  created_at: string;
}

export interface Memory {
  id: string;
  user_id: string;
  category: string;
  content: string;
  importance: number;
  created_at: string;
  updated_at: string;
}

export interface AiUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface AiResponse {
  response: string;
  usage?: AiUsage;
}

export interface NeuronCost {
  input_neurons: number;
  output_neurons: number;
  total: number;
}
