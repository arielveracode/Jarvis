const Chat = {
  conversations: [],
  currentConversationId: null,
  isLoading: false,
  memories: [],

  async loadConversations() {
    try {
      const res = await fetch('/api/conversations', { headers: Auth.headers() });
      if (!res.ok) return;
      this.conversations = await res.json();
      this.renderConversationList();
    } catch (_) {}
  },

  renderConversationList() {
    const list = document.getElementById('conversation-list');
    if (this.conversations.length === 0) {
      list.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:24px;font-size:12px">Sin conversaciones</p>';
      return;
    }

    list.innerHTML = this.conversations.map(c => `
      <div class="conversation-item ${c.id === this.currentConversationId ? 'active' : ''}"
           onclick="Chat.openConversation('${c.id}')">
        <span class="title">${this.escapeHtml(c.title)}</span>
        <button class="delete-btn" onclick="event.stopPropagation();Chat.deleteConversation('${c.id}')"
                title="Eliminar">&#x2715;</button>
      </div>
    `).join('');
  },

  async openConversation(id) {
    this.currentConversationId = id;
    this.renderConversationList();
    closeSidebar();

    const container = document.getElementById('messages-container');
    container.innerHTML = '<div style="text-align:center;padding:32px;color:var(--text-muted)">Cargando...</div>';

    try {
      const res = await fetch(`/api/conversations/${id}`, { headers: Auth.headers() });
      if (!res.ok) return;
      const data = await res.json();

      document.getElementById('chat-title').textContent = data.conversation.title;
      container.innerHTML = '';

      for (const msg of data.messages) {
        if (msg.role === 'system') continue;
        this.appendMessage(msg.role, msg.content, msg.neurons_used);
      }

      this.scrollToBottom();
    } catch (_) {
      container.innerHTML = '<div style="text-align:center;padding:32px;color:var(--danger)">Error al cargar</div>';
    }
  },

  async deleteConversation(id) {
    try {
      await fetch(`/api/conversations/${id}`, {
        method: 'DELETE',
        headers: Auth.headers(),
      });

      if (this.currentConversationId === id) {
        this.currentConversationId = null;
        this.showWelcome();
      }

      await this.loadConversations();
    } catch (_) {}
  },

  async sendMessage() {
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text || this.isLoading) return;

    this.isLoading = true;
    input.value = '';
    autoResizeTextarea(input);
    updateSendButton();

    this.hideWelcome();
    this.appendMessage('user', text);
    this.showTyping();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: Auth.headers(),
        body: JSON.stringify({
          conversation_id: this.currentConversationId,
          message: text,
        }),
      });

      const data = await res.json();
      this.hideTyping();

      if (!res.ok) {
        if (data.error === 'quota_exceeded' || data.error === 'quota_low') {
          this.appendMessage('assistant', data.message);
          this.updateUsage();
        } else {
          this.appendMessage('assistant', `Error: ${data.error || data.message || 'Error desconocido'}`);
        }
        return;
      }

      if (!this.currentConversationId) {
        this.currentConversationId = data.conversation_id;
      }

      this.appendMessage('assistant', data.response, data.usage?.neurons_this_message);
      this.updateUsage();
      await this.loadConversations();
    } catch (err) {
      this.hideTyping();
      this.appendMessage('assistant', 'Error de conexión. Verifique su red e intente nuevamente.');
    } finally {
      this.isLoading = false;
    }
  },

  appendMessage(role, content, neurons) {
    const container = document.getElementById('messages-container');
    const div = document.createElement('div');
    div.className = `message ${role}`;

    const avatar = role === 'assistant' ? 'J' : 'U';
    const formattedContent = this.formatContent(content);
    const meta = neurons ? `<div class="meta">${Math.round(neurons * 1000) / 1000} neurons</div>` : '';

    div.innerHTML = `
      <div class="avatar">${avatar}</div>
      <div>
        <div class="content">${formattedContent}</div>
        ${meta}
      </div>
    `;

    container.appendChild(div);
    this.scrollToBottom();
  },

  showTyping() {
    const container = document.getElementById('messages-container');
    const div = document.createElement('div');
    div.id = 'typing';
    div.className = 'message assistant';
    div.innerHTML = `
      <div class="avatar">J</div>
      <div class="typing-indicator"><span></span><span></span><span></span></div>
    `;
    container.appendChild(div);
    this.scrollToBottom();
  },

  hideTyping() {
    document.getElementById('typing')?.remove();
  },

  showWelcome() {
    const container = document.getElementById('messages-container');
    container.innerHTML = `
      <div class="welcome" id="welcome">
        <svg class="arc-reactor" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="28" fill="none" stroke="#3b82f6" stroke-width="1.5" opacity="0.3"/>
          <circle cx="32" cy="32" r="18" fill="none" stroke="#3b82f6" stroke-width="1" opacity="0.5"/>
          <circle cx="32" cy="32" r="7" fill="#3b82f6" opacity="0.8"/>
        </svg>
        <h2>Buenos días.</h2>
        <p>¿En qué puedo asistirle?</p>
      </div>
    `;
    document.getElementById('chat-title').textContent = 'JARVIS';
  },

  hideWelcome() {
    document.getElementById('welcome')?.remove();
  },

  formatContent(text) {
    let html = this.escapeHtml(text);

    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\n/g, '<br>');

    return html;
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  scrollToBottom() {
    const container = document.getElementById('messages-container');
    requestAnimationFrame(() => {
      container.scrollTop = container.scrollHeight;
    });
  },

  async updateUsage() {
    try {
      const res = await fetch('/api/usage', { headers: Auth.headers() });
      if (!res.ok) return;
      const data = await res.json();

      const text = `${Math.round(data.neurons_used)} / ${data.neurons_limit} neurons`;
      document.getElementById('usage-text').textContent = text;

      const fill = document.getElementById('usage-fill');
      fill.style.width = `${data.percentage_used}%`;
      fill.className = 'fill';
      if (data.percentage_used >= 90) fill.classList.add('danger');
      else if (data.percentage_used >= 70) fill.classList.add('warning');

      const dot = document.getElementById('status-dot');
      dot.className = 'status-dot';
      if (data.status === 'exhausted') dot.classList.add('error');
      else if (data.status === 'warning') dot.classList.add('warning');
    } catch (_) {
      document.getElementById('usage-text').textContent = 'Sin conexión';
    }
  },

  async loadMemories() {
    try {
      const res = await fetch('/api/memories', { headers: Auth.headers() });
      if (!res.ok) return;
      this.memories = await res.json();
      this.renderMemories();
    } catch (_) {}
  },

  renderMemories() {
    const list = document.getElementById('memory-list');
    if (this.memories.length === 0) {
      list.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:32px;font-size:13px">Sin memorias guardadas</p>';
      return;
    }

    list.innerHTML = this.memories.map(m => `
      <div class="memory-item">
        <div class="category">${this.escapeHtml(m.category)}</div>
        <div class="text">${this.escapeHtml(m.content)}</div>
        <div class="actions">
          <button class="btn btn-ghost" style="font-size:11px;padding:4px 8px;color:var(--danger)"
                  onclick="Chat.deleteMemory('${m.id}')">Eliminar</button>
        </div>
      </div>
    `).join('');
  },

  async addMemory() {
    const input = document.getElementById('memory-input');
    const category = document.getElementById('memory-category');
    const content = input.value.trim();
    if (!content) return;

    try {
      await fetch('/api/memories', {
        method: 'POST',
        headers: Auth.headers(),
        body: JSON.stringify({ content, category: category.value }),
      });
      input.value = '';
      await this.loadMemories();
    } catch (_) {}
  },

  async deleteMemory(id) {
    try {
      await fetch(`/api/memories/${id}`, {
        method: 'DELETE',
        headers: Auth.headers(),
      });
      await this.loadMemories();
    } catch (_) {}
  },
};
