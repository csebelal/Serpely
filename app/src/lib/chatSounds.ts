export type ChatSoundPreset =
  | 'chime'
  | 'bubble'
  | 'bell'
  | 'sparkle'
  | 'ping'
  | 'slack'
  | 'neural'
  | 'reward'
  | 'none';

export const CHAT_SOUND_PRESETS: { value: ChatSoundPreset; label: string; desc: string }[] = [
  { value: 'chime', label: 'Smart Pop', desc: 'iMessage-style tactile pop + shimmer' },
  { value: 'slack', label: 'Slack Knock-Tap', desc: 'Crisp wood-knock + bright fifth chime' },
  { value: 'neural', label: 'Neural Bloom', desc: 'ChatGPT/Siri-style warm AI chord swell' },
  { value: 'reward', label: 'Reward Ding', desc: 'Duolingo-style bright major-triad ding' },
  { value: 'bubble', label: 'Liquid Drop', desc: 'Bouncy double-droplet resonant bubble' },
  { value: 'bell', label: 'Glass Aura', desc: 'Modern marimba-glass chime with overtones' },
  { value: 'sparkle', label: 'AI Flourish', desc: 'Catchy 4-note futuristic AI sparkle' },
  { value: 'ping', label: 'Tech Pulse', desc: 'Sleek resonant sonar ping + sub-tap' },
  { value: 'none', label: 'Silent (Off)', desc: 'No popup sound by default' },
];

export function playChatSound(preset: ChatSoundPreset = 'chime'): void {
  if (preset === 'none') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-10, ctx.currentTime);
    compressor.knee.setValueAtTime(12, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.002, ctx.currentTime);
    compressor.release.setValueAtTime(0.12, ctx.currentTime);
    compressor.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.setValueAtTime(1.0, ctx.currentTime);
    master.connect(compressor);

    const now = ctx.currentTime;

    const tone = (
      offset: number,
      freqStart: number,
      freqEnd: number,
      duration: number,
      peak: number,
      type: OscillatorType = 'sine',
      detune = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.detune.setValueAtTime(detune, now + offset);
      osc.frequency.setValueAtTime(freqStart, now + offset);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + offset + Math.min(duration * 0.55, 0.08));
      }
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(peak, now + offset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + offset);
      osc.stop(now + offset + duration + 0.02);
    };

    const tap = (offset: number, freq = 1800, peak = 0.04) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.35, now + offset + 0.025);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, now + offset);
      filter.Q.setValueAtTime(2.5, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(peak, now + offset + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.03);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.035);
    };

    if (preset === 'chime') {
      // Tactile snap + warm C6 -> G6 major-fifth shimmer
      tap(0, 2200, 0.22);
      tone(0, 523.25, 783.99, 0.16, 0.42, 'sine');
      tone(0.045, 1046.5, 1046.5, 0.28, 0.34, 'sine', 4);
      tone(0.045, 1567.98, 1567.98, 0.24, 0.16, 'triangle', -4);
    } else if (preset === 'bubble') {
      // Bouncy double water-drop pop
      tone(0, 360, 960, 0.1, 0.46, 'sine');
      tone(0.075, 620, 1280, 0.13, 0.38, 'sine');
      tap(0.075, 1600, 0.16);
    } else if (preset === 'bell') {
      // Glass marimba + harmonic ninth overtone
      tap(0, 2600, 0.18);
      tone(0, 880, 880, 0.4, 0.4, 'sine');
      tone(0, 1318.51, 1318.51, 0.32, 0.22, 'sine', 5);
      tone(0.015, 1975.53, 1975.53, 0.25, 0.12, 'triangle', -5);
    } else if (preset === 'sparkle') {
      // Catchy 4-note E-major pentatonic AI flourish
      const notes = [659.25, 830.61, 987.77, 1318.51];
      notes.forEach((n, idx) => {
        const t = idx * 0.055;
        tone(t, n, n, idx === 3 ? 0.32 : 0.15, 0.36, 'sine', idx % 2 === 0 ? 4 : -4);
        tone(t, n * 2, n * 2, 0.12, 0.12, 'triangle');
      });
    } else if (preset === 'ping') {
      // Sleek sonar pulse + subtle sub-thump
      tone(0, 140, 65, 0.11, 0.42, 'sine');
      tone(0, 880, 880, 0.34, 0.4, 'sine');
      tone(0.01, 1760, 1760, 0.22, 0.14, 'sine', 3);
    } else if (preset === 'slack') {
      // Crisp Slack-style double wood knock + bright G5->D6 fifth chime
      tap(0, 1100, 0.3);
      tone(0, 260, 110, 0.06, 0.35, 'triangle');
      tap(0.08, 1500, 0.26);
      tone(0.08, 783.99, 783.99, 0.16, 0.36, 'sine');
      tone(0.14, 1174.66, 1174.66, 0.28, 0.34, 'sine', 4);
    } else if (preset === 'neural') {
      // ChatGPT/Siri-style warm Cmaj9 ambient bloom
      const chord = [523.25, 659.25, 783.99, 1174.66];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.detune.setValueAtTime(idx % 2 === 0 ? 5 : -5, now);
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 3 ? 0.18 : 0.24, now + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.48);
      });
    } else if (preset === 'reward') {
      // Duolingo-style cheerful C6 -> E6 -> G6 -> C7 reward ding
      const triad = [1046.5, 1318.51, 1567.98];
      triad.forEach((f, idx) => {
        const t = idx * 0.055;
        tap(t, 2800, 0.12);
        tone(t, f, f, idx === 2 ? 0.34 : 0.14, 0.36, 'sine');
        tone(t, f * 2, f * 2, 0.12, 0.1, 'triangle');
      });
    }

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch {
    /* ignore autoplay/audio context blocks */
  }
}
