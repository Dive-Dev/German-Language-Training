// Zero-dependency Web Audio study music synthesizer (works 100% offline & on GitHub Pages)
const MUSIC_PREF_KEY = 'dw_music_prefs_v1';

export const TRACKS = [
  {
    id: 'berlin-lofi',
    name: 'Berlin Lo-Fi Study',
    subtitle: 'Warm electric keys',
    bpm: 72,
  },
  {
    id: 'vienna-classic',
    name: 'Vienna Focus',
    subtitle: 'Gentle classical arpeggios',
    bpm: 84,
  },
  {
    id: 'alpine-rain',
    name: 'Alpine Rain Pad',
    subtitle: 'Soft rain & warm harmonic pad',
    bpm: 60,
  },
];

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class StudyMusicPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.timerId = null;
    this.step = 0;
    this.noiseNode = null;
    this.noiseGain = null;
    this.onChange = null;

    const saved = this.loadPrefs();
    this.trackId = saved.trackId;
    this.volume = saved.volume;
  }

  loadPrefs() {
    try {
      const raw = localStorage.getItem(MUSIC_PREF_KEY);
      if (!raw) return { trackId: 'berlin-lofi', volume: 0.35 };
      const parsed = JSON.parse(raw);
      return {
        trackId: TRACKS.some((t) => t.id === parsed.trackId) ? parsed.trackId : 'berlin-lofi',
        volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.35,
      };
    } catch {
      return { trackId: 'berlin-lofi', volume: 0.35 };
    }
  }

  savePrefs() {
    try {
      localStorage.setItem(MUSIC_PREF_KEY, JSON.stringify({ trackId: this.trackId, volume: this.volume }));
    } catch {
      // Ignore storage quota errors
    }
  }

  ensureAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  notify() {
    if (typeof this.onChange === 'function') {
      this.onChange({
        isPlaying: this.isPlaying,
        trackId: this.trackId,
        volume: this.volume,
      });
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.04);
    }
    this.savePrefs();
    this.notify();
  }

  setTrack(trackId) {
    if (!TRACKS.some((t) => t.id === trackId)) return;
    this.trackId = trackId;
    this.step = 0;
    this.savePrefs();
    if (this.isPlaying) {
      this.stopLoop();
      this.startLoop();
    }
    this.notify();
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    if (!this.ensureAudio()) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.startLoop();
    this.notify();
  }

  pause() {
    this.isPlaying = false;
    this.stopLoop();
    this.notify();
  }

  // Softly lower background music while German speech pronunciation plays
  duckTemporarily(ms = 2200) {
    if (!this.isPlaying || !this.masterGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.volume * 0.08, now, 0.05);
    setTimeout(() => {
      if (this.isPlaying && this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.25);
      }
    }, ms);
  }

  playTone(freq, durationSec, { type = 'sine', gain = 0.12, attack = 0.04, cutoff = 1800 } = {}) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  playSuccessChime() {
    if (!this.ensureAudio()) return;
    const notes = [60, 64, 67, 72];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.playTone(midiToFreq(n), 0.45, { type: 'triangle', gain: 0.09, attack: 0.015, cutoff: 2400 });
      }, idx * 75);
    });
  }

  startRainLayer() {
    if (!this.ctx || !this.masterGain || this.noiseNode) return;
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.05;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.25;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.noiseNode = src;
    this.noiseGain = gain;
  }

  stopRainLayer() {
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch {}
      this.noiseNode = null;
    }
    if (this.noiseGain) {
      try {
        this.noiseGain.disconnect();
      } catch {}
      this.noiseGain = null;
    }
  }

  startLoop() {
    this.stopLoop();
    const track = TRACKS.find((t) => t.id === this.trackId) || TRACKS[0];
    const stepMs = Math.round((60 / track.bpm) * 500); // eighth-note pulse

    if (this.trackId === 'alpine-rain') {
      this.startRainLayer();
    }

    const tick = () => {
      if (!this.isPlaying) return;
      this.triggerStep(this.step);
      this.step = (this.step + 1) % 32;
    };

    tick();
    this.timerId = setInterval(tick, stepMs);
  }

  stopLoop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.stopRainLayer();
  }

  triggerStep(step) {
    if (this.trackId === 'berlin-lofi') {
      // Warm jazz-lofi chords: Cmaj9 -> Am9 -> Fmaj9 -> G6
      const chords = [
        [48, 60, 64, 67, 71, 74],
        [45, 57, 60, 64, 67, 71],
        [41, 53, 57, 60, 64, 67],
        [43, 55, 59, 62, 64, 69],
      ];
      const bar = Math.floor(step / 8);
      const pos = step % 8;
      const chord = chords[bar % chords.length];

      if (pos === 0) {
        this.playTone(midiToFreq(chord[0]), 2.6, { type: 'sine', gain: 0.14, attack: 0.05, cutoff: 700 });
        chord.slice(1, 5).forEach((m, i) => {
          setTimeout(() => {
            if (this.isPlaying) {
              this.playTone(midiToFreq(m), 2.1, { type: 'triangle', gain: 0.055, attack: 0.04, cutoff: 1300 });
            }
          }, i * 35);
        });
      } else if (pos === 3 || pos === 6) {
        const melodyNote = chord[3 + (pos % 2)] + (bar % 2 === 1 ? 12 : 0);
        this.playTone(midiToFreq(melodyNote), 0.9, { type: 'sine', gain: 0.05, attack: 0.03, cutoff: 1500 });
      }
      return;
    }

    if (this.trackId === 'vienna-classic') {
      // Gentle Alberti / classical arpeggios in C major -> G -> Am -> F
      const patterns = [
        [60, 67, 64, 67, 60, 67, 64, 72],
        [59, 67, 62, 67, 59, 67, 62, 71],
        [57, 64, 60, 64, 57, 64, 60, 69],
        [53, 60, 57, 60, 53, 60, 57, 65],
      ];
      const bar = Math.floor(step / 8);
      const pos = step % 8;
      const note = patterns[bar % patterns.length][pos];
      this.playTone(midiToFreq(note), 0.65, { type: 'triangle', gain: 0.07, attack: 0.015, cutoff: 1900 });
      if (pos === 0) {
        this.playTone(midiToFreq(patterns[bar % patterns.length][0] - 12), 2.2, {
          type: 'sine',
          gain: 0.09,
          attack: 0.05,
          cutoff: 800,
        });
      }
      return;
    }

    // alpine-rain: serene slow harmonic pads over soft rain
    const pads = [
      [48, 60, 67, 74],
      [43, 59, 67, 74],
      [45, 60, 64, 72],
      [41, 57, 64, 69],
    ];
    if (step % 8 === 0) {
      const chord = pads[Math.floor(step / 8) % pads.length];
      chord.forEach((m) => {
        this.playTone(midiToFreq(m), 3.8, { type: 'sine', gain: 0.06, attack: 0.65, cutoff: 1000 });
      });
    }
  }
}

export const musicPlayer = new StudyMusicPlayer();
