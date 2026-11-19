import { Env, UserContext, Conversation, Message, Memory } from '../types';

export class SupabaseClient {
  private url: string;
  private anonKey: string;
  private token: string;

  constructor(env: Env, token: string) {
    this.url = env.SUPABASE_URL;
    this.anonKey = env.SUPABASE_ANON_KEY;
    this.token = token;
  }

  private headers(): Record<string, string> {
    return {
      'apikey': this.anonKey,
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  private async request(path: string, options: RequestInit = {}): Promise<Response> {
    const res = await fetch(`${this.url}${path}`, {
      ...options,
      headers: { ...this.headers(), ...(options.headers as Record<string, string> || {}) },
    });
    return res;
  }

  async verifyUser(): Promise<UserContext | null> {
    const res = await this.request('/auth/v1/user');
    if (!res.ok) return null;
    const user = await res.json() as { id: string; email: string };
    return { id: user.id, email: user.email, token: this.token };
  }

  // --- Conversations ---

  async listConversations(): Promise<Conversation[]> {
    const res = await this.request(
      '/rest/v1/conversations?select=id,title,created_at,updated_at&order=updated_at.desc&limit=50'
    );
    if (!res.ok) return [];
    return res.json() as Promise<Conversation[]>;
  }

  async getConversation(id: string): Promise<Conversation | null> {
    const res = await this.request(
      `/rest/v1/conversations?id=eq.${id}&select=*`
    );
    if (!res.ok) return null;
    const rows = await res.json() as Conversation[];
    return rows[0] || null;
  }

  async createConversation(userId: string, title: string): Promise<Conversation | null> {
    const res = await this.request('/rest/v1/conversations', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({ user_id: userId, title }),
    });
    if (!res.ok) return null;
    const rows = await res.json() as Conversation[];
    return rows[0] || null;
  }

  async deleteConversation(id: string): Promise<boolean> {
    const res = await this.request(`/rest/v1/conversations?id=eq.${id}`, {
      method: 'DELETE',
    });
    return res.ok;
  }

  async updateConversationTitle(id: string, title: string): Promise<boolean> {
    const res = await this.request(`/rest/v1/conversations?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    });
    return res.ok;
  }

  // --- Messages ---

  async getMessages(conversationId: string, limit: number): Promise<Message[]> {
    const res = await this.request(
      `/rest/v1/messages?conversation_id=eq.${conversationId}&select=id,role,content,neurons_used,created_at&order=created_at.desc&limit=${limit}`
    );
    if (!res.ok) return [];
    const messages = await res.json() as Message[];
    return messages.reverse();
  }

  async insertMessage(conversationId: string, role: string, content: string, tokensInput: number, tokensOutput: number, neurons: number): Promise<boolean> {
    const res = await this.request('/rest/v1/messages', {
      method: 'POST',
      body: JSON.stringify({
        conversation_id: conversationId,
        role,
        content,
        tokens_input: tokensInput,
        tokens_output: tokensOutput,
        neurons_used: neurons,
      }),
    });
    return res.ok;
  }

  // --- Memories ---

  async listMemories(): Promise<Memory[]> {
    const res = await this.request(
      '/rest/v1/memories?select=*&order=importance.desc,updated_at.desc&limit=50'
    );
    if (!res.ok) return [];
    return res.json() as Promise<Memory[]>;
  }

  async createMemory(userId: string, content: string, category: string, importance: number): Promise<Memory | null> {
    const res = await this.request('/rest/v1/memories', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({ user_id: userId, content, category, importance }),
    });
    if (!res.ok) return null;
    const rows = await res.json() as Memory[];
    return rows[0] || null;
  }

  async deleteMemory(id: string): Promise<boolean> {
    const res = await this.request(`/rest/v1/memories?id=eq.${id}`, {
      method: 'DELETE',
    });
    return res.ok;
  }

  // --- Usage ---

  async trackUsage(neurons: number): Promise<number> {
    const res = await this.request('/rest/v1/rpc/track_usage', {
      method: 'POST',
      body: JSON.stringify({ p_neurons: neurons }),
    });
    if (!res.ok) return -1;
    return res.json() as Promise<number>;
  }

  async getDailyNeurons(): Promise<number> {
    const res = await this.request('/rest/v1/rpc/get_daily_neurons', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    if (!res.ok) return -1;
    return res.json() as Promise<number>;
  }

  async reserveQuota(estimatedNeurons: number, dailyLimit: number): Promise<number> {
    const res = await this.request('/rest/v1/rpc/reserve_quota', {
      method: 'POST',
      body: JSON.stringify({ p_estimated_neurons: estimatedNeurons, p_daily_limit: dailyLimit }),
    });
    if (!res.ok) return -1;
    return res.json() as Promise<number>;
  }

  async adjustQuota(reservedNeurons: number, actualNeurons: number): Promise<number> {
    const res = await this.request('/rest/v1/rpc/adjust_quota', {
      method: 'POST',
      body: JSON.stringify({ p_reserved_neurons: reservedNeurons, p_actual_neurons: actualNeurons }),
    });
    if (!res.ok) return -1;
    return res.json() as Promise<number>;
  }

  // --- Action Log ---

  async log(userId: string, action: string, details: Record<string, unknown> = {}, isError = false): Promise<void> {
    await this.request('/rest/v1/action_log', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, action, details, is_error: isError }),
    });
  }
}
