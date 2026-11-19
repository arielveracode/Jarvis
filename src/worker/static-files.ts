// AUTO-GENERATED — do not edit manually
export const STATIC_FILES: Record<string, { content: string; contentType: string }> = {
  '/index.html': { content: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#0a0e17">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="JARVIS">
  <link rel="manifest" href="/manifest.json">
  <link rel="icon" href="/icons/icon-192.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/icons/icon-192.svg">
  <link rel="stylesheet" href="/css/jarvis.css">
  <title>JARVIS</title>
</head>
<body>
  <!-- Auth Screen -->
  <div id="auth-screen" class="auth-screen">
    <div class="auth-card">
      <h2>JARVIS</h2>
      <p id="auth-subtitle">Acceso del propietario</p>
      <div id="auth-error" class="auth-error"></div>
      <form id="auth-form">
        <div class="form-group">
          <label for="auth-email">Correo electrónico</label>
          <input type="email" id="auth-email" required autocomplete="email">
        </div>
        <div class="form-group">
          <label for="auth-password">Contraseña</label>
          <input type="password" id="auth-password" required autocomplete="current-password">
        </div>
        <div class="form-group" id="invite-group" style="display:none">
          <label for="auth-invite">Código de invitación</label>
          <input type="text" id="auth-invite" autocomplete="off">
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;padding:12px" id="auth-submit">
          Iniciar sesión
        </button>
      </form>
      <div class="auth-toggle">
        <span id="auth-toggle-text">¿Primera vez?</span>
        <a id="auth-toggle-link" onclick="toggleAuthMode()">Registrarse</a>
      </div>
    </div>
  </div>

  <!-- Main App -->
  <div id="app" style="display:none">
    <!-- Sidebar -->
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <span class="status-dot" id="status-dot"></span>
        <h1>JARVIS</h1>
      </div>
      <div class="sidebar-actions">
        <button class="btn btn-ghost" style="flex:1" onclick="newConversation()">+ Nueva</button>
        <button class="btn btn-ghost" onclick="openMemoryPanel()">Memoria</button>
      </div>
      <div class="conversation-list" id="conversation-list"></div>
      <div class="sidebar-footer">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span id="usage-text">Cargando...</span>
          <a style="color:var(--text-muted);cursor:pointer;font-size:11px" onclick="logout()">Salir</a>
        </div>
        <div class="usage-bar">
          <div class="fill" id="usage-fill" style="width:0%"></div>
        </div>
      </div>
    </aside>

    <!-- Main Chat -->
    <main class="main">
      <div class="chat-header">
        <button class="menu-toggle" onclick="toggleSidebar()">&#9776;</button>
        <span class="title" id="chat-title">JARVIS</span>
        <div style="display:flex;gap:6px;align-items:center">
          <button id="voice-toggle-btn" class="btn btn-ghost btn-icon" onclick="Voice.toggle()" title="Activar respuestas de voz" aria-label="Activar voz" style="font-size:16px;width:36px;height:36px;padding:0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
          <button class="btn btn-ghost" style="font-size:12px;padding:6px 10px" onclick="openMemoryPanel()">Memoria</button>
        </div>
      </div>
      <div class="messages-container" id="messages-container">
        <div class="welcome" id="welcome">
          <svg class="arc-reactor" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="28" fill="none" stroke="#3b82f6" stroke-width="1.5" opacity="0.3"/>
            <circle cx="32" cy="32" r="18" fill="none" stroke="#3b82f6" stroke-width="1" opacity="0.5"/>
            <circle cx="32" cy="32" r="7" fill="#3b82f6" opacity="0.8"/>
          </svg>
          <h2>Buenos días.</h2>
          <p>¿En qué puedo asistirle?</p>
        </div>
      </div>
      <div class="input-area">
        <div id="voice-status" class="voice-status" style="display:none"></div>
        <div class="input-wrapper">
          <button class="btn-mic" id="mic-btn" onclick="Voice.startListening()" aria-label="Hablar con JARVIS" title="Hablar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>
          <textarea
            id="message-input"
            placeholder="Escriba un mensaje..."
            rows="1"
            onkeydown="handleInputKeydown(event)"
            oninput="autoResizeTextarea(this)"
          ></textarea>
          <button class="btn-send" id="send-btn" onclick="sendMessage()" disabled>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13"/>
            </svg>
          </button>
        </div>
      </div>
    </main>

    <!-- Memory Panel -->
    <div class="overlay" id="overlay" onclick="closeMemoryPanel()"></div>
    <div class="memory-panel" id="memory-panel">
      <div class="memory-panel-header">
        <h3>Memoria persistente</h3>
        <button class="btn btn-ghost" onclick="closeMemoryPanel()" style="padding:4px 10px">✕</button>
      </div>
      <div class="memory-list" id="memory-list">
        <p style="color:var(--text-muted);text-align:center;padding:32px;font-size:13px">
          Sin memorias guardadas
        </p>
      </div>
      <div class="memory-add">
        <textarea id="memory-input" placeholder="Agregar nueva memoria..."></textarea>
        <div class="row">
          <select id="memory-category">
            <option value="general">General</option>
            <option value="preferencia">Preferencia</option>
            <option value="dato">Dato personal</option>
            <option value="trabajo">Trabajo</option>
            <option value="instruccion">Instrucción</option>
          </select>
          <button class="btn btn-primary" onclick="addMemory()">Guardar</button>
        </div>
      </div>
    </div>
  </div>

  <script src="/js/auth.js"></script>
  <script src="/js/chat.js"></script>
  <script src="/js/voice.js"></script>
  <script src="/js/app.js"></script>
</body>
</html>
`, contentType: 'text/html; charset=utf-8' },
  '/sw.js': { content: `const CACHE_NAME = 'jarvis-v3';
const STATIC_ASSETS = [
  '/',
  '/css/jarvis.css',
  '/js/app.js',
  '/js/auth.js',
  '/js/chat.js',
  '/js/voice.js',
  '/manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (url.pathname.startsWith('/api/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);

      return cached || fetched;
    })
  );
});
`, contentType: 'application/javascript; charset=utf-8' },
  '/manifest.json': { content: `{
  "name": "JARVIS",
  "short_name": "JARVIS",
  "description": "Asistente personal inteligente",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0e17",
  "theme_color": "#0a0e17",
  "orientation": "any",
  "icons": [
    {
      "src": "/icons/icon-192.svg",
      "sizes": "192x192",
      "type": "image/svg+xml",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-512.svg",
      "sizes": "512x512",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
`, contentType: 'application/json; charset=utf-8' },
  '/css/jarvis.css': { content: `:root {
  --bg-primary: #0a0e17;
  --bg-secondary: #111827;
  --bg-tertiary: #1f2937;
  --bg-input: #1a2235;
  --text-primary: #e5e7eb;
  --text-secondary: #9ca3af;
  --text-muted: #6b7280;
  --accent: #3b82f6;
  --accent-hover: #2563eb;
  --accent-glow: rgba(59, 130, 246, 0.15);
  --danger: #ef4444;
  --success: #22c55e;
  --warning: #f59e0b;
  --border: #1f2937;
  --radius: 12px;
  --radius-sm: 8px;
  --transition: 0.2s ease;
  --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

html, body {
  height: 100%;
  font-family: var(--font);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 15px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  overflow: hidden;
}

/* --- Layout --- */
#app {
  display: flex;
  height: 100dvh;
  width: 100%;
}

.sidebar {
  width: 280px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  transition: transform var(--transition);
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-header h1 {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 2px;
  color: var(--accent);
}

.sidebar-header .status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success);
  flex-shrink: 0;
}

.sidebar-header .status-dot.warning { background: var(--warning); }
.sidebar-header .status-dot.error { background: var(--danger); }

.sidebar-actions {
  padding: 12px 16px;
  display: flex;
  gap: 8px;
}

.conversation-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px 8px;
}

.conversation-item {
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background var(--transition);
  margin-bottom: 2px;
}

.conversation-item:hover { background: var(--bg-tertiary); }
.conversation-item.active { background: var(--accent-glow); border-left: 2px solid var(--accent); }

.conversation-item .title {
  font-size: 13px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.conversation-item .delete-btn {
  opacity: 0;
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 14px;
  padding: 2px 6px;
  border-radius: 4px;
}

.conversation-item:hover .delete-btn { opacity: 1; }
.conversation-item .delete-btn:hover { color: var(--danger); }

.sidebar-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-muted);
}

.usage-bar {
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: 2px;
  margin-top: 6px;
  overflow: hidden;
}

.usage-bar .fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.5s ease;
}

.usage-bar .fill.warning { background: var(--warning); }
.usage-bar .fill.danger { background: var(--danger); }

/* --- Main Chat Area --- */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chat-header {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-secondary);
}

.chat-header .title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: pointer;
  padding: 4px 8px;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  scroll-behavior: smooth;
}

.message {
  max-width: 780px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  gap: 12px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.message .avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.message.assistant .avatar {
  background: var(--accent-glow);
  color: var(--accent);
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.message.user .avatar {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.message .content {
  flex: 1;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-primary);
  min-width: 0;
}

.message .content p { margin-bottom: 8px; }
.message .content p:last-child { margin-bottom: 0; }

.message .content code {
  background: var(--bg-tertiary);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.message .content pre {
  background: var(--bg-tertiary);
  padding: 12px;
  border-radius: var(--radius-sm);
  overflow-x: auto;
  margin: 8px 0;
}

.message .content pre code {
  background: none;
  padding: 0;
  font-size: 13px;
}

.message .meta {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 8px 0;
}

.typing-indicator span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.4;
  animation: pulse 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

@keyframes pulse {
  0%, 80%, 100% { opacity: 0.4; transform: scale(1); }
  40% { opacity: 1; transform: scale(1.2); }
}

/* --- Input Area --- */
.input-area {
  padding: 16px;
  border-top: 1px solid var(--border);
  background: var(--bg-secondary);
}

.input-wrapper {
  max-width: 780px;
  margin: 0 auto;
  display: flex;
  gap: 8px;
  align-items: flex-end;
}

.input-wrapper textarea {
  flex: 1;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 16px;
  color: var(--text-primary);
  font-family: var(--font);
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  min-height: 44px;
  max-height: 200px;
  outline: none;
  transition: border-color var(--transition);
}

.input-wrapper textarea:focus {
  border-color: var(--accent);
}

.input-wrapper textarea::placeholder {
  color: var(--text-muted);
}

/* --- Buttons --- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  border: none;
  font-family: var(--font);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
  white-space: nowrap;
}

.btn-primary {
  background: var(--accent);
  color: white;
}

.btn-primary:hover { background: var(--accent-hover); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border);
}

.btn-ghost:hover { background: var(--bg-tertiary); color: var(--text-primary); }

.btn-icon {
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: var(--radius);
}

.btn-send {
  background: var(--accent);
  color: white;
  border-radius: var(--radius);
  width: 44px;
  height: 44px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background var(--transition);
}

.btn-send:hover { background: var(--accent-hover); }
.btn-send:disabled { opacity: 0.4; cursor: not-allowed; }

/* --- Auth Screen --- */
.auth-screen {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100dvh;
  padding: 16px;
}

.auth-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  width: 100%;
  max-width: 400px;
}

.auth-card h2 {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 3px;
  color: var(--accent);
  text-align: center;
  margin-bottom: 8px;
}

.auth-card p {
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-group input {
  width: 100%;
  padding: 10px 14px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: 14px;
  outline: none;
  transition: border-color var(--transition);
}

.form-group input:focus { border-color: var(--accent); }

.auth-error {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: var(--danger);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  margin-bottom: 16px;
  display: none;
}

.auth-toggle {
  text-align: center;
  margin-top: 16px;
  font-size: 13px;
  color: var(--text-muted);
}

.auth-toggle a {
  color: var(--accent);
  text-decoration: none;
  cursor: pointer;
}

/* --- Welcome Message --- */
.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  padding: 32px;
  color: var(--text-muted);
}

.welcome .arc-reactor {
  width: 64px;
  height: 64px;
  margin-bottom: 24px;
  opacity: 0.6;
}

.welcome h2 {
  font-size: 20px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

/* --- Memory Panel --- */
.memory-panel {
  position: fixed;
  top: 0;
  right: -400px;
  width: 400px;
  max-width: 100vw;
  height: 100dvh;
  background: var(--bg-secondary);
  border-left: 1px solid var(--border);
  z-index: 100;
  transition: right 0.3s ease;
  display: flex;
  flex-direction: column;
}

.memory-panel.open { right: 0; }

.memory-panel-header {
  padding: 16px;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.memory-panel-header h3 { font-size: 16px; font-weight: 600; }

.memory-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.memory-item {
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  padding: 12px;
  margin-bottom: 8px;
}

.memory-item .category {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--accent);
  margin-bottom: 4px;
}

.memory-item .text {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.5;
}

.memory-item .actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.memory-add {
  padding: 12px 16px;
  border-top: 1px solid var(--border);
}

.memory-add textarea {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  color: var(--text-primary);
  font-family: var(--font);
  font-size: 13px;
  resize: none;
  height: 60px;
  outline: none;
  margin-bottom: 8px;
}

.memory-add .row {
  display: flex;
  gap: 8px;
}

.memory-add select {
  flex: 1;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 6px 10px;
  color: var(--text-primary);
  font-size: 13px;
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 99;
  display: none;
}

.overlay.visible { display: block; }

/* --- Voice UI --- */
.btn-mic {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: all var(--transition);
}

.btn-mic:hover { background: var(--bg-input); color: var(--text-primary); }

.btn-mic.listening {
  background: var(--danger);
  color: white;
  border-color: var(--danger);
  animation: mic-pulse 1s infinite;
}

@keyframes mic-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
  50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
}

#voice-toggle-btn.active {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-glow);
}

.voice-status {
  max-width: 780px;
  margin: 0 auto 6px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  padding: 4px 12px;
  border-radius: 20px;
  text-align: center;
}

.voice-status.listening {
  color: var(--danger);
  background: rgba(239, 68, 68, 0.1);
  animation: status-blink 1s infinite;
}

.voice-status.speaking {
  color: var(--accent);
  background: var(--accent-glow);
  animation: status-blink 1.5s infinite;
}

@keyframes status-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.voice-toast {
  position: fixed;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  color: var(--text-primary);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 200;
  white-space: nowrap;
  pointer-events: none;
}

.voice-toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* --- Mobile --- */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100dvh;
    z-index: 50;
    transform: translateX(-100%);
  }

  .sidebar.open { transform: translateX(0); }

  .menu-toggle { display: block; }

  .memory-panel { width: 100vw; right: -100vw; }
}
`, contentType: 'text/css; charset=utf-8' },
  '/js/app.js': { content: `// --- App initialization ---
document.addEventListener('DOMContentLoaded', async () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  if (Auth.init()) {
    const user = await Auth.getSession();
    if (user) {
      showApp();
      return;
    }
  }

  document.getElementById('auth-screen').style.display = 'flex';
});

// --- Auth form ---
document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('auth-error');
  errorEl.style.display = 'none';

  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;

  try {
    if (Auth.isRegisterMode) {
      const invite = document.getElementById('auth-invite').value.trim();
      const result = await Auth.signup(email, password, invite);
      errorEl.style.display = 'block';
      errorEl.style.background = 'rgba(34,197,94,0.1)';
      errorEl.style.borderColor = 'rgba(34,197,94,0.3)';
      errorEl.style.color = 'var(--success)';
      errorEl.textContent = result.message || 'Registro exitoso. Verificá tu correo.';
    } else {
      await Auth.login(email, password);
      showApp();
    }
  } catch (err) {
    errorEl.style.display = 'block';
    errorEl.style.background = 'rgba(239,68,68,0.1)';
    errorEl.style.borderColor = 'rgba(239,68,68,0.3)';
    errorEl.style.color = 'var(--danger)';
    errorEl.textContent = err.message;
  }
});

async function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';

  Chat.updateUsage();
  Chat.loadConversations();
  Chat.loadMemories();
  if (typeof Voice !== 'undefined') Voice.init();

  document.getElementById('message-input').focus();
}

// --- Global functions ---
function sendMessage() { Chat.sendMessage(); }
function newConversation() {
  Chat.currentConversationId = null;
  Chat.showWelcome();
  Chat.renderConversationList();
  closeSidebar();
  document.getElementById('message-input').focus();
}

function logout() { Auth.logout(); }

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
}

function openMemoryPanel() {
  Chat.loadMemories();
  document.getElementById('memory-panel').classList.add('open');
  document.getElementById('overlay').classList.add('visible');
}

function closeMemoryPanel() {
  document.getElementById('memory-panel').classList.remove('open');
  document.getElementById('overlay').classList.remove('visible');
}

function addMemory() { Chat.addMemory(); }

function handleInputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResizeTextarea(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  updateSendButton();
}

function updateSendButton() {
  const input = document.getElementById('message-input');
  const btn = document.getElementById('send-btn');
  btn.disabled = !input.value.trim() || Chat.isLoading;
}

document.getElementById('message-input').addEventListener('input', updateSendButton);
`, contentType: 'application/javascript; charset=utf-8' },
  '/js/auth.js': { content: `const Auth = {
  token: null,
  user: null,
  isRegisterMode: false,

  init() {
    try {
      const saved = localStorage.getItem('jarvis_session');
      if (saved) {
        const session = JSON.parse(saved);
        if (session.access_token && session.expires_at > Date.now() / 1000) {
          this.token = session.access_token;
          this.refreshToken = session.refresh_token;
          return true;
        }
      }
    } catch (_) {}
    return false;
  },

  async login(email, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error de autenticación');

    this.token = data.access_token;
    this.refreshToken = data.refresh_token;
    this.user = data.user;

    try {
      localStorage.setItem('jarvis_session', JSON.stringify({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
      }));
    } catch (_) {}

    return data;
  },

  async signup(email, password, inviteCode) {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, invite_code: inviteCode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error en el registro');
    return data;
  },

  async getSession() {
    if (!this.token) return null;
    const res = await fetch('/api/auth/session', {
      headers: { 'Authorization': \`Bearer \${this.token}\` },
    });
    if (!res.ok) {
      this.logout();
      return null;
    }
    this.user = await res.json();
    return this.user;
  },

  headers() {
    return {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${this.token}\`,
    };
  },

  async refreshSession() {
    if (!this.refreshToken) return false;
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: this.refreshToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      this.token = data.access_token;
      this.refreshToken = data.refresh_token;
      try {
        localStorage.setItem('jarvis_session', JSON.stringify({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at,
        }));
      } catch (_) {}
      return true;
    } catch (_) { return false; }
  },

  async authenticatedFetch(url, options = {}) {
    let res = await fetch(url, { ...options, headers: { ...this.headers(), ...(options.headers || {}) } });
    if (res.status === 401 && this.refreshToken) {
      const refreshed = await this.refreshSession();
      if (refreshed) {
        res = await fetch(url, { ...options, headers: { ...this.headers(), ...(options.headers || {}) } });
      } else {
        this.logout();
      }
    }
    return res;
  },

  logout() {
    this.token = null;
    this.user = null;
    try { localStorage.removeItem('jarvis_session'); } catch (_) {}
    document.getElementById('app').style.display = 'none';
    document.getElementById('auth-screen').style.display = 'flex';
  },
};

function toggleAuthMode() {
  Auth.isRegisterMode = !Auth.isRegisterMode;
  const inviteGroup = document.getElementById('invite-group');
  const submitBtn = document.getElementById('auth-submit');
  const toggleText = document.getElementById('auth-toggle-text');
  const toggleLink = document.getElementById('auth-toggle-link');
  const subtitle = document.getElementById('auth-subtitle');

  if (Auth.isRegisterMode) {
    inviteGroup.style.display = 'block';
    submitBtn.textContent = 'Registrarse';
    toggleText.textContent = '¿Ya tiene cuenta?';
    toggleLink.textContent = 'Iniciar sesión';
    subtitle.textContent = 'Crear cuenta de propietario';
  } else {
    inviteGroup.style.display = 'none';
    submitBtn.textContent = 'Iniciar sesión';
    toggleText.textContent = '¿Primera vez?';
    toggleLink.textContent = 'Registrarse';
    subtitle.textContent = 'Acceso del propietario';
  }

  document.getElementById('auth-error').style.display = 'none';
}
`, contentType: 'application/javascript; charset=utf-8' },
  '/js/chat.js': { content: `const Chat = {
  conversations: [],
  currentConversationId: null,
  isLoading: false,
  memories: [],

  async loadConversations() {
    try {
      const res = await Auth.authenticatedFetch('/api/conversations');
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

    list.innerHTML = this.conversations.map(c => \`
      <div class="conversation-item \${c.id === this.currentConversationId ? 'active' : ''}"
           onclick="Chat.openConversation('\${c.id}')">
        <span class="title">\${this.escapeHtml(c.title)}</span>
        <button class="delete-btn" onclick="event.stopPropagation();Chat.deleteConversation('\${c.id}')"
                title="Eliminar">&#x2715;</button>
      </div>
    \`).join('');
  },

  async openConversation(id) {
    this.currentConversationId = id;
    this.renderConversationList();
    closeSidebar();

    const container = document.getElementById('messages-container');
    container.innerHTML = '<div style="text-align:center;padding:32px;color:var(--text-muted)">Cargando...</div>';

    try {
      const res = await Auth.authenticatedFetch(\`/api/conversations/\${id}\`);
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
      await Auth.authenticatedFetch(\`/api/conversations/\${id}\`, {
        method: 'DELETE',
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
      const res = await Auth.authenticatedFetch('/api/chat', {
        method: 'POST',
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
          this.appendMessage('assistant', \`Error: \${data.error || data.message || 'Error desconocido'}\`);
        }
        return;
      }

      if (!this.currentConversationId) {
        this.currentConversationId = data.conversation_id;
      }

      this.appendMessage('assistant', data.response, data.usage?.neurons_this_message);
      if (typeof Voice !== 'undefined') Voice.speak(data.response);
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
    div.className = \`message \${role}\`;

    const avatar = role === 'assistant' ? 'J' : 'U';
    const formattedContent = this.formatContent(content);
    const meta = neurons ? \`<div class="meta">\${Math.round(neurons * 1000) / 1000} neurons</div>\` : '';

    div.innerHTML = \`
      <div class="avatar">\${avatar}</div>
      <div>
        <div class="content">\${formattedContent}</div>
        \${meta}
      </div>
    \`;

    container.appendChild(div);
    this.scrollToBottom();
  },

  showTyping() {
    const container = document.getElementById('messages-container');
    const div = document.createElement('div');
    div.id = 'typing';
    div.className = 'message assistant';
    div.innerHTML = \`
      <div class="avatar">J</div>
      <div class="typing-indicator"><span></span><span></span><span></span></div>
    \`;
    container.appendChild(div);
    this.scrollToBottom();
  },

  hideTyping() {
    document.getElementById('typing')?.remove();
  },

  showWelcome() {
    const container = document.getElementById('messages-container');
    container.innerHTML = \`
      <div class="welcome" id="welcome">
        <svg class="arc-reactor" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="28" fill="none" stroke="#3b82f6" stroke-width="1.5" opacity="0.3"/>
          <circle cx="32" cy="32" r="18" fill="none" stroke="#3b82f6" stroke-width="1" opacity="0.5"/>
          <circle cx="32" cy="32" r="7" fill="#3b82f6" opacity="0.8"/>
        </svg>
        <h2>Buenos días.</h2>
        <p>¿En qué puedo asistirle?</p>
      </div>
    \`;
    document.getElementById('chat-title').textContent = 'JARVIS';
  },

  hideWelcome() {
    document.getElementById('welcome')?.remove();
  },

  formatContent(text) {
    let html = this.escapeHtml(text);

    html = html.replace(/\`\`\`(\\w*)\\n([\\s\\S]*?)\`\`\`/g, '<pre><code>$2</code></pre>');
    html = html.replace(/\`([^\`]+)\`/g, '<code>$1</code>');
    html = html.replace(/\\*\\*(.+?)\\*\\*/g, '<strong>$1</strong>');
    html = html.replace(/\\n/g, '<br>');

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
      const res = await Auth.authenticatedFetch('/api/usage');
      if (!res.ok) return;
      const data = await res.json();

      const text = \`\${Math.round(data.neurons_used)} / \${data.neurons_limit} neurons\`;
      document.getElementById('usage-text').textContent = text;

      const fill = document.getElementById('usage-fill');
      fill.style.width = \`\${data.percentage_used}%\`;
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
      const res = await Auth.authenticatedFetch('/api/memories');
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

    list.innerHTML = this.memories.map(m => \`
      <div class="memory-item">
        <div class="category">\${this.escapeHtml(m.category)}</div>
        <div class="text">\${this.escapeHtml(m.content)}</div>
        <div class="actions">
          <button class="btn btn-ghost" style="font-size:11px;padding:4px 8px;color:var(--danger)"
                  onclick="Chat.deleteMemory('\${m.id}')">Eliminar</button>
        </div>
      </div>
    \`).join('');
  },

  async addMemory() {
    const input = document.getElementById('memory-input');
    const category = document.getElementById('memory-category');
    const content = input.value.trim();
    if (!content) return;

    try {
      await Auth.authenticatedFetch('/api/memories', {
        method: 'POST',
        body: JSON.stringify({ content, category: category.value }),
      });
      input.value = '';
      await this.loadMemories();
    } catch (_) {}
  },

  async deleteMemory(id) {
    try {
      await Auth.authenticatedFetch(\`/api/memories/\${id}\`, {
        method: 'DELETE',
      });
      await this.loadMemories();
    } catch (_) {}
  },
};
`, contentType: 'application/javascript; charset=utf-8' },
  '/js/voice.js': { content: `const Voice = {
  enabled: false,
  recognizing: false,
  speaking: false,
  recognition: null,
  synthesis: window.speechSynthesis || null,
  voices: [],
  selectedVoice: null,
  audioUnlocked: false,

  init() {
    if (this.synthesis) {
      this.loadVoices();
      if (this.synthesis.onvoiceschanged !== undefined) {
        this.synthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
    this.loadSettings();
    const micBtn = document.getElementById('mic-btn');
    if (micBtn) {
      if (!this.isRecognitionSupported()) {
        micBtn.style.opacity = '0.4';
        micBtn.title = 'Reconocimiento de voz no disponible en este navegador';
      }
    }
  },

  loadVoices() {
    this.voices = this.synthesis.getVoices();
    this.selectBestVoice();
  },

  selectBestVoice() {
    if (!this.voices.length) return;
    const priorities = [
      v => v.lang === 'en-GB' && /daniel|arthur|oliver|malcolm|james/i.test(v.name),
      v => v.lang === 'en-GB',
      v => v.lang.startsWith('en') && !v.name.toLowerCase().includes('female') && !v.name.toLowerCase().includes('samantha'),
      v => v.lang.startsWith('en'),
    ];
    for (const test of priorities) {
      const voice = this.voices.find(test);
      if (voice) { this.selectedVoice = voice; return; }
    }
    this.selectedVoice = this.voices[0] || null;
  },

  loadSettings() {
    try {
      this.enabled = localStorage.getItem('jarvis_voice') === 'true';
      const saved = localStorage.getItem('jarvis_voice_name');
      if (saved && this.voices.length) {
        const v = this.voices.find(v => v.name === saved);
        if (v) this.selectedVoice = v;
      }
    } catch (e) {}
    this.updateVoiceButton();
  },

  unlockAudio() {
    if (this.audioUnlocked || !this.synthesis) return;
    this.audioUnlocked = true;
    try {
      const u = new SpeechSynthesisUtterance('');
      u.volume = 0;
      this.synthesis.speak(u);
    } catch (e) {}
  },

  toggle() {
    this.unlockAudio();
    this.enabled = !this.enabled;
    try { localStorage.setItem('jarvis_voice', String(this.enabled)); } catch (e) {}
    this.updateVoiceButton();
    if (!this.enabled) { this.synthesis && this.synthesis.cancel(); this.setVoiceStatus('idle'); }
    this.showToast(this.enabled ? '🔊 Voz activada' : '🔇 Voz desactivada');
  },

  updateVoiceButton() {
    const btn = document.getElementById('voice-toggle-btn');
    if (!btn) return;
    btn.classList.toggle('active', this.enabled);
    btn.title = this.enabled ? 'Voz ON — click para desactivar' : 'Activar respuestas de voz';
  },

  speak(text) {
    if (!this.enabled || !text || !this.synthesis) return;
    this.synthesis.cancel();
    const clean = text
      .replace(/\`\`\`[\\s\\S]*?\`\`\`/g, 'bloque de código.')
      .replace(/\`[^\`]+\`/g, '')
      .replace(/\\*\\*([^*]+)\\*\\*/g, '$1')
      .replace(/\\*([^*]+)\\*/g, '$1')
      .replace(/<[^>]+>/g, '')
      .trim();
    if (!clean) return;

    const utterance = new SpeechSynthesisUtterance(clean);
    if (this.selectedVoice) utterance.voice = this.selectedVoice;
    utterance.rate = 0.95;
    utterance.pitch = 0.85;
    utterance.volume = 1.0;

    utterance.onstart = () => { this.speaking = true; this.setVoiceStatus('speaking'); };
    utterance.onend = () => { this.speaking = false; this.setVoiceStatus('idle'); };
    utterance.onerror = () => { this.speaking = false; this.setVoiceStatus('idle'); };

    this.synthesis.speak(utterance);
  },

  stopSpeaking() {
    this.synthesis && this.synthesis.cancel();
    this.speaking = false;
    this.setVoiceStatus('idle');
  },

  isRecognitionSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  startListening() {
    this.unlockAudio();
    if (!this.isRecognitionSupported()) {
      this.showToast('Reconocimiento de voz no disponible en este navegador.');
      return;
    }
    if (this.recognizing) { this.recognition && this.recognition.stop(); return; }

    this.synthesis && this.synthesis.cancel();
    this.speaking = false;
    this.setVoiceStatus('idle');

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRec();
    this.recognition.lang = 'es-AR';
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      this.recognizing = true;
      this.setMicState('listening');
      this.setVoiceStatus('listening');
    };

    this.recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const isFinal = event.results[event.results.length - 1].isFinal;
      const input = document.getElementById('message-input');
      if (input) {
        input.value = transcript;
        if (typeof autoResizeTextarea === 'function') autoResizeTextarea(input);
        if (typeof updateSendButton === 'function') updateSendButton();
      }
      if (isFinal) this.recognition.stop();
    };

    this.recognition.onend = () => {
      this.recognizing = false;
      this.setMicState('idle');
      this.setVoiceStatus('idle');
      const input = document.getElementById('message-input');
      if (input && input.value.trim() && typeof Chat !== 'undefined') {
        setTimeout(() => Chat.sendMessage(), 300);
      }
    };

    this.recognition.onerror = (event) => {
      this.recognizing = false;
      this.setMicState('idle');
      this.setVoiceStatus('idle');
      if (event.error === 'not-allowed') {
        this.showToast('Permiso de micrófono denegado. Habilitelo en Ajustes > Safari.');
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        this.showToast('Error de voz: ' + event.error);
      }
    };

    try { this.recognition.start(); } catch (e) { this.recognizing = false; this.setMicState('idle'); }
  },

  setMicState(state) {
    const btn = document.getElementById('mic-btn');
    if (!btn) return;
    btn.className = 'btn-mic' + (state === 'listening' ? ' listening' : '');
    btn.setAttribute('aria-label', state === 'listening' ? 'Escuchando... toque para detener' : 'Hablar con JARVIS');
  },

  setVoiceStatus(state) {
    const el = document.getElementById('voice-status');
    if (!el) return;
    const labels = { listening: '● Escuchando...', speaking: '◆ JARVIS hablando...', processing: '◎ Procesando...' };
    if (state === 'idle') {
      el.style.display = 'none';
      el.textContent = '';
    } else {
      el.style.display = 'block';
      el.className = 'voice-status ' + state;
      el.textContent = labels[state] || '';
    }
  },

  showToast(msg) {
    const existing = document.getElementById('voice-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'voice-toast';
    toast.className = 'voice-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
  },
};
`, contentType: 'application/javascript; charset=utf-8' },
  '/icons/icon-192.svg': { content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192">
  <rect width="192" height="192" rx="40" fill="#0a0e17"/>
  <circle cx="96" cy="96" r="52" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.3"/>
  <circle cx="96" cy="96" r="36" fill="none" stroke="#3b82f6" stroke-width="2" opacity="0.5"/>
  <circle cx="96" cy="96" r="14" fill="#3b82f6" opacity="0.9"/>
  <line x1="96" y1="44" x2="96" y2="68" stroke="#3b82f6" stroke-width="2" opacity="0.4"/>
  <line x1="96" y1="124" x2="96" y2="148" stroke="#3b82f6" stroke-width="2" opacity="0.4"/>
  <line x1="44" y1="96" x2="68" y2="96" stroke="#3b82f6" stroke-width="2" opacity="0.4"/>
  <line x1="124" y1="96" x2="148" y2="96" stroke="#3b82f6" stroke-width="2" opacity="0.4"/>
</svg>
`, contentType: 'image/svg+xml' },
  '/icons/icon-512.svg': { content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="96" fill="#0a0e17"/>
  <circle cx="256" cy="256" r="140" fill="none" stroke="#3b82f6" stroke-width="4" opacity="0.3"/>
  <circle cx="256" cy="256" r="96" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.5"/>
  <circle cx="256" cy="256" r="38" fill="#3b82f6" opacity="0.9"/>
  <line x1="256" y1="116" x2="256" y2="176" stroke="#3b82f6" stroke-width="3" opacity="0.4"/>
  <line x1="256" y1="336" x2="256" y2="396" stroke="#3b82f6" stroke-width="3" opacity="0.4"/>
  <line x1="116" y1="256" x2="176" y2="256" stroke="#3b82f6" stroke-width="3" opacity="0.4"/>
  <line x1="336" y1="256" x2="396" y2="256" stroke="#3b82f6" stroke-width="3" opacity="0.4"/>
</svg>
`, contentType: 'image/svg+xml' },
};

export function serveStatic(path: string): Response | null {
  const normalised = path === "/" ? "/index.html" : path;
  const file = STATIC_FILES[normalised] ?? STATIC_FILES[path] ?? null;
  if (!file) return null;
  return new Response(file.content, {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
