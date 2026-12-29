// Web Audio API 合成街機音效（含雷射、必殺技、暴擊、Fever、濃煙干擾）＋ iPadOS 廣東話朗讀 (zh-HK TTS)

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

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.18, delay = 0, endFreq = null) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.055, 'triangle', 0.12);
  }

  playCorrect(combo = 1) {
    const base = 523.25 + Math.min(combo - 1, 6) * 45;
    this.playTone(base, 0.11, 'triangle', 0.2, 0);
    this.playTone(base * 1.25, 0.17, 'triangle', 0.22, 0.08);
  }

  playLaser() {
    this.playTone(960, 0.16, 'sawtooth', 0.13, 0, 260);
    this.playTone(620, 0.14, 'triangle', 0.15, 0.08, 180);
  }

  playUltimate() {
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'sawtooth', 0.16, i * 0.06);
    });
  }

  playPowerup() {
    this.playTone(660, 0.09, 'sine', 0.18, 0);
    this.playTone(880, 0.09, 'sine', 0.18, 0.07);
    this.playTone(1320, 0.16, 'triangle', 0.2, 0.14);
  }

  playWrong() {
    this.playTone(230, 0.18, 'sawtooth', 0.14, 0, 140);
    this.playTone(170, 0.24, 'sawtooth', 0.14, 0.12, 110);
  }

  playFreeze() {
    this.playTone(880, 0.08, 'sine', 0.14, 0);
    this.playTone(620, 0.12, 'sine', 0.14, 0.07);
    this.playTone(440, 0.16, 'sine', 0.14, 0.14);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.22, idx * 0.1);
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
    utter.rate = 1.02;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  }
}

export const sound = new SoundManager();
