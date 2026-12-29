// Web Audio API 合成街機音效 ＋ iPadOS 廣東話朗讀 (zh-HK TTS)

class SoundManager {
  constructor() {
    this.sfxEnabled = true;
    this.ttsEnabled = true;
    this.ctx = null;
    this.hkVoice = null;
    this.initVoices();
  }

  initVoices() {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      // 優先尋找香港廣東話語音 (zh-HK / Cantonese)
      this.hkVoice =
        voices.find((v) => /zh[-_]HK/i.test(v.lang)) ||
        voices.find((v) => /Cantonese|Sin-?Ji|Tracy|Danny/i.test(v.name)) ||
        voices.find((v) => /zh[-_]TW/i.test(v.lang)) ||
        voices.find((v) => /^zh/i.test(v.lang)) ||
        null;
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.18, delay = 0) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, 'triangle', 0.12);
  }

  playCorrect(combo = 1) {
    const base = 523.25 + Math.min(combo - 1, 6) * 45;
    this.playTone(base, 0.12, 'triangle', 0.2, 0);
    this.playTone(base * 1.25, 0.18, 'triangle', 0.22, 0.09);
  }

  playWrong() {
    this.playTone(230, 0.18, 'sawtooth', 0.14, 0);
    this.playTone(170, 0.24, 'sawtooth', 0.14, 0.12);
  }

  playFreeze() {
    this.playTone(880, 0.08, 'sine', 0.14, 0);
    this.playTone(620, 0.12, 'sine', 0.14, 0.07);
    this.playTone(440, 0.16, 'sine', 0.14, 0.14);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.22, idx * 0.11);
    });
  }

  stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, force = false) {
    if (!force && !this.ttsEnabled) return;
    if (!('speechSynthesis' in window) || !text) return;

    this.stopSpeech();
    // 清理符號令廣東話朗讀更自然
    const clean = text
      .replace(/°C/g, '攝氏度')
      .replace(/O·PARK/g, 'O Park')
      .replace(/Y·PARK/g, 'Y Park')
      .replace(/T·PARK/g, 'T Park')
      .replace(/AQHI/g, '空氣質素健康指數')
      .replace(/pH/g, '酸鹼值 pH')
      .replace(/[「」『』（）()]/g, ' ');

    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'zh-HK';
    if (this.hkVoice) utter.voice = this.hkVoice;
    utter.rate = 1.0;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  }
}

export const sound = new SoundManager();
