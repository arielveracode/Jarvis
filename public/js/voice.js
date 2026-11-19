const Voice = {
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
      .replace(/```[\s\S]*?```/g, 'bloque de código.')
      .replace(/`[^`]+`/g, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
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
