export type BrainwaveStateId = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';

export interface BrainwaveState {
  id: BrainwaveStateId;
  name: string;
  minFreq: number;
  maxFreq: number;
  defaultBeat: number;
  description: string;
  benefits: string[];
  colorClass: string; // Tailwind color accent
  glowColor: string;  // Visualizer glow hex/css
}

export type NoiseType = 'none' | 'white' | 'pink' | 'brown';

export interface NoiseSettings {
  type: NoiseType;
  volume: number; // 0.0 to 1.0
}

export type OscillatorType = 'sine' | 'triangle' | 'square' | 'sawtooth';

export interface Preset {
  name: string;
  leftFreq: number;
  rightFreq: number;
  noiseType: NoiseType;
  noiseVolume: number;
  oscType: OscillatorType;
  description: string;
}

export interface SessionInfo {
  isActive: boolean;
  durationSeconds: number; // For timers (0 meaning infinite)
  timeRemaining: number;   // In seconds
  initialDuration: number;
}
