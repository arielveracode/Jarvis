// --- App initialization ---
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
