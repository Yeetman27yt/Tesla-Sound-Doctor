import { NoiseType, OscillatorType } from '../types';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;

  // Tone generation nodes
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private leftGain: GainNode | null = null;
  private rightGain: GainNode | null = null;
  private merger: ChannelMergerNode | null = null;
  private masterGain: GainNode | null = null;

  // Background noise nodes
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseBuffers: Record<string, AudioBuffer> = {};

  // Analytical nodes for visualizers
  public leftAnalyser: AnalyserNode | null = null;
  public rightAnalyser: AnalyserNode | null = null;

  // Internal state parameters
  private leftFreq: number = 200;
  private rightFreq: number = 210;
  private oscType: OscillatorType = 'sine';
  private masterVolume: number = 0.3;      // 0.0 to 1.0
  private noiseTypeValue: NoiseType = 'none';
  private noiseVolumeValue: number = 0.1;  // 0.0 to 1.0

  constructor() {
    // Lazy initialize to bypass auto-play blocks and server-side execution issues
  }

  private initContext() {
    if (this.ctx) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      // Setup analysis nodes
      this.leftAnalyser = this.ctx.createAnalyser();
      this.leftAnalyser.fftSize = 256;
      this.rightAnalyser = this.ctx.createAnalyser();
      this.rightAnalyser.fftSize = 256;

      // Build static noise buffers once context is present
      this.buildNoiseBuffers();
    } catch (e) {
      console.error('Web Audio API is not supported in this environment:', e);
    }
  }

  private buildNoiseBuffers() {
    if (!this.ctx) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = 4 * sampleRate; // 4 seconds of seamless loop

    // 1. White Noise Buffer
    const whiteBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const whiteData = whiteBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      whiteData[i] = Math.random() * 2.0 - 1.0;
    }
    this.noiseBuffers['white'] = whiteBuffer;

    // 2. Pink Noise Buffer (Paul Kellet's refined 1/f approximation)
    const pinkBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const pinkData = pinkBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2.0 - 1.0;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pinkData[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      pinkData[i] *= 0.11; // Bring volume level into focus
      b6 = white * 0.115926;
    }
    this.noiseBuffers['pink'] = pinkBuffer;

    // 3. Brown Noise Buffer (Integrated random walk 1/f^2 - deeply relaxing)
    const brownBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const brownData = brownBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2.0 - 1.0;
      brownData[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = brownData[i];
      brownData[i] *= 3.8; // Volume compensation
    }
    this.noiseBuffers['brown'] = brownBuffer;
  }

  public async start(): Promise<boolean> {
    this.initContext();
    if (!this.ctx) return false;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.isPlaying) return true;

    try {
      const t = this.ctx.currentTime;

      // 1. Create Tone Sources
      this.leftOsc = this.ctx.createOscillator();
      this.rightOsc = this.ctx.createOscillator();

      this.leftOsc.type = this.oscType;
      this.rightOsc.type = this.oscType;

      this.leftOsc.frequency.setValueAtTime(this.leftFreq, t);
      this.rightOsc.frequency.setValueAtTime(this.rightFreq, t);

      // 2. Individual Gain Controls (To maintain perfect separate amplitude)
      this.leftGain = this.ctx.createGain();
      this.rightGain = this.ctx.createGain();

      this.leftGain.gain.setValueAtTime(0.5, t); // Half master potential per channel
      this.rightGain.gain.setValueAtTime(0.5, t);

      // 3. Routing through analyzers
      if (this.leftAnalyser && this.rightAnalyser) {
        this.leftOsc.connect(this.leftAnalyser);
        this.leftAnalyser.connect(this.leftGain);

        this.rightOsc.connect(this.rightAnalyser);
        this.rightAnalyser.connect(this.rightGain);
      } else {
        this.leftOsc.connect(this.leftGain);
        this.rightOsc.connect(this.rightGain);
      }

      // 4. Stereo Panning Separation (The ChannelMerger creates pure absolute separation)
      this.merger = this.ctx.createChannelMerger(2);
      this.leftGain.connect(this.merger, 0, 0);  // Output 0 connects to Left channel
      this.rightGain.connect(this.merger, 0, 1); // Output 0 connects to Right channel

      // 5. Master Gain node
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolume, t);

      // Join everything
      this.merger.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Start frequencies
      this.leftOsc.start(t);
      this.rightOsc.start(t);

      // 6. Support ambient noise routing
      this.noiseGain = this.ctx.createGain();
      this.noiseGain.gain.setValueAtTime(this.noiseVolumeValue, t);
      this.noiseGain.connect(this.ctx.destination);

      this.isPlaying = true;

      // Start active background noise if any
      if (this.noiseTypeValue !== 'none') {
        this.startNoiseNode();
      }

      return true;
    } catch (e) {
      console.error('Failed to boot synthesis chain:', e);
      return false;
    }
  }

  private startNoiseNode() {
    if (!this.ctx || !this.isPlaying || this.noiseTypeValue === 'none' || !this.noiseGain) return;

    this.stopNoiseNode();

    const buffer = this.noiseBuffers[this.noiseTypeValue];
    if (!buffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(this.noiseGain);
    
    const t = this.ctx.currentTime;
    source.start(t);
    this.noiseSource = source;
  }

  private stopNoiseNode() {
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
      } catch (e) {
        // Source might not have started
      }
      this.noiseSource.disconnect();
      this.noiseSource = null;
    }
  }

  public stop() {
    if (!this.isPlaying) return;

    const t = this.ctx ? this.ctx.currentTime : 0;

    // Fade out to prevent popping click
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, t);
      this.masterGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    }
    
    if (this.noiseGain && this.ctx) {
      this.noiseGain.gain.cancelScheduledValues(t);
      this.noiseGain.gain.setValueAtTime(this.noiseGain.gain.value, t);
      this.noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    }

    setTimeout(() => {
      this.cleanupNodes();
    }, 100);
  }

  private cleanupNodes() {
    this.stopNoiseNode();

    if (this.leftOsc) {
      try { this.leftOsc.stop(); } catch (e) {}
      this.leftOsc.disconnect();
      this.leftOsc = null;
    }
    if (this.rightOsc) {
      try { this.rightOsc.stop(); } catch (e) {}
      this.rightOsc.disconnect();
      this.rightOsc = null;
    }

    if (this.leftGain) { this.leftGain.disconnect(); this.leftGain = null; }
    if (this.rightGain) { this.rightGain.disconnect(); this.rightGain = null; }
    if (this.merger) { this.merger.disconnect(); this.merger = null; }
    if (this.masterGain) { this.masterGain.disconnect(); this.masterGain = null; }
    if (this.noiseGain) { this.noiseGain.disconnect(); this.noiseGain = null; }

    this.isPlaying = false;
  }

  // Pure dynamic parameter updates (No pop, dynamically updated)
  public updateFrequencies(left: number, right: number) {
    this.leftFreq = left;
    this.rightFreq = right;

    if (this.isPlaying && this.ctx) {
      const t = this.ctx.currentTime;
      if (this.leftOsc) {
        this.leftOsc.frequency.setTargetAtTime(left, t, 0.015);
      }
      if (this.rightOsc) {
        this.rightOsc.frequency.setTargetAtTime(right, t, 0.015);
      }
    }
  }

  public setOscillatorType(type: OscillatorType) {
    this.oscType = type;
    if (this.isPlaying && this.leftOsc && this.rightOsc) {
      this.leftOsc.type = type;
      this.rightOsc.type = type;
    }
  }

  public setMasterVolume(vol: number) {
    this.masterVolume = vol;
    if (this.isPlaying && this.masterGain && this.ctx) {
      const t = this.ctx.currentTime;
      // Linear ramp to avoid audio clicks
      this.masterGain.gain.setTargetAtTime(vol, t, 0.02);
    }
  }

  public setNoiseSettings(type: NoiseType, vol: number) {
    const typeChanged = this.noiseTypeValue !== type;
    this.noiseTypeValue = type;
    this.noiseVolumeValue = vol;

    if (this.isPlaying && this.ctx) {
      const t = this.ctx.currentTime;
      if (this.noiseGain) {
        this.noiseGain.gain.setTargetAtTime(vol, t, 0.02);
      }

      if (typeChanged) {
        if (type === 'none') {
          this.stopNoiseNode();
        } else {
          this.startNoiseNode();
        }
      }
    }
  }

  public getAnalyserData(): { left: Uint8Array; right: Uint8Array } | null {
    if (!this.isPlaying || !this.leftAnalyser || !this.rightAnalyser) return null;

    const leftData = new Uint8Array(this.leftAnalyser.frequencyBinCount);
    const rightData = new Uint8Array(this.rightAnalyser.frequencyBinCount);

    // Get time domain or frequency domain
    this.leftAnalyser.getByteTimeDomainData(leftData);
    this.rightAnalyser.getByteTimeDomainData(rightData);

    return { left: leftData, right: rightData };
  }

  public getActiveState() {
    return this.isPlaying;
  }
}

// Single persistent instance for the application to prevent multiple audio context chains on hot reload
export const audioInstance = new AudioManager();
