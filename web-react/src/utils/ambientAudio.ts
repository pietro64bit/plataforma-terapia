// Gerador de som ambiente de natureza (chuva suave, brisa e ondas calmas) via Web Audio API

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private lfo: OscillatorNode | null = null;
  private dropletTimer: ReturnType<typeof setInterval> | null = null;
  private isPlaying = false;
  private volume = 0.25;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Cria buffer de ruído marrom/rosa suave (som orgânico de chuva leve e folhas) */
  private createNatureNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Filtro browniano suave para remover agudos estridentes
        lastOut = (lastOut + 0.025 * white) / 1.025;
        data[i] = lastOut * 2.8;
      }
    }
    return buffer;
  }

  /** Toca uma gota d'água suave em escala pentatônica natural */
  private playSoftDroplet(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    try {
      const ctx = this.ctx;
      // Notas suaves em Fá pentatônica (F4, G4, A4, C5, D5)
      const notes = [349.23, 392.0, 440.0, 523.25, 587.33];
      const freq = notes[Math.floor(Math.random() * notes.length)];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 1.45);
    } catch {
      // ignore
    }
  }

  public start(): boolean {
    if (this.isPlaying) return true;
    try {
      const ctx = this.ensureContext();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(Math.max(this.volume, 0.01), ctx.currentTime + 2.2);
      master.connect(ctx.destination);
      this.masterGain = master;

      const noiseBuffer = this.createNatureNoiseBuffer(ctx, 6);

      // Camada 1: Chuva leve contínua na floresta
      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.setValueAtTime(620, ctx.currentTime);
      rainFilter.Q.setValueAtTime(0.45, ctx.currentTime);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.55, ctx.currentTime);

      rainSource.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(master);
      rainSource.start();
      this.noiseSource = rainSource;

      // Camada 2: Brisa suave / ondas lentas (modulação orgânica a cada ~12s)
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.setValueAtTime(320, ctx.currentTime);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
      lfoGain.gain.setValueAtTime(160, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();
      this.lfo = lfo;

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.75, ctx.currentTime);

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSource.start(0, 1.5);
      this.windSource = windSource;

      // Camada 3: Gotas d'água esparsas e gentis
      this.dropletTimer = setInterval(() => {
        if (Math.random() < 0.65) {
          this.playSoftDroplet();
        }
      }, 2800);

      this.isPlaying = true;
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx) return;
    if (this.dropletTimer) {
      clearInterval(this.dropletTimer);
      this.dropletTimer = null;
    }

    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    }

    const rain = this.noiseSource;
    const wind = this.windSource;
    const lfo = this.lfo;
    setTimeout(() => {
      try { rain?.stop(); rain?.disconnect(); } catch { /* ignore */ }
      try { wind?.stop(); wind?.disconnect(); } catch { /* ignore */ }
      try { lfo?.stop(); lfo?.disconnect(); } catch { /* ignore */ }
    }, 750);

    this.noiseSource = null;
    this.windSource = null;
    this.lfo = null;
    this.isPlaying = false;
  }

  public setVolume(val: number): void {
    this.volume = Math.min(1, Math.max(0, val));
    if (this.isPlaying && this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(this.volume, 0.001), this.ctx.currentTime, 0.15);
    }
  }

  public playChime(pitch = 432): void {
    try {
      const ctx = this.ensureContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.35);
    } catch {
      // ignore
    }
  }

  /** Voz básica alegre do avatar ("Uhuu!") ao finalizar ou comemorar */
  public playHappyVoice(texto = 'Uhuu!'): void {
    try {
      // Melodia cartoon alegre de 3 notas ascendentes
      const ctx = this.ensureContext();
      const notas = [523.25, 659.25, 783.99, 1046.5];
      notas.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + i * 0.07;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });

      // Fala síntese "Uhuu!" em tom fofo e animado
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(texto);
        utter.lang = 'pt-BR';
        utter.pitch = 1.55;
        utter.rate = 1.2;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // ignore
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
