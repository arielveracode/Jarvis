const Auth = {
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
      headers: { 'Authorization': `Bearer ${this.token}` },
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
      'Authorization': `Bearer ${this.token}`,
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
