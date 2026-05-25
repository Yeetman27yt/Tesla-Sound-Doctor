import { BrainwaveState, Preset } from '../types';

export const BRAINWAVE_STATES: BrainwaveState[] = [
  {
    id: 'delta',
    name: 'Delta',
    minFreq: 0.5,
    maxFreq: 4,
    defaultBeat: 2.5,
    description: 'Slow, deep brainwaves associated with restorative sleep and profound states of relaxation.',
    benefits: ['Deep healing & cellular recovery', 'Anti-aging & growth hormone trigger', 'Supreme pain relief & calm sleep'],
    colorClass: 'emerald',
    glowColor: '#10b981'
  },
  {
    id: 'theta',
    name: 'Theta',
    minFreq: 4,
    maxFreq: 8,
    defaultBeat: 6.0,
    description: 'Associated with deep meditation, gateway states, high-level creativity, and light REM sleep.',
    benefits: ['Intuitive, subconscious connection', 'Super-learning & memory retention', 'Deep meditation & dream integration'],
    colorClass: 'indigo',
    glowColor: '#6366f1'
  },
  {
    id: 'alpha',
    name: 'Alpha',
    minFreq: 8,
    maxFreq: 12,
    defaultBeat: 10.0,
    description: 'Reflects a relaxed, alert, and receptive mental state—ideal for focus, flowing work, and stress reduction.',
    benefits: ['Reduced stress & anxiety levels', 'Flow state immersion', 'Passive learning & high focus'],
    colorClass: 'cyan',
    glowColor: '#06b6d4'
  },
  {
    id: 'beta',
    name: 'Beta',
    minFreq: 12,
    maxFreq: 30,
    defaultBeat: 20.0,
    description: 'A state of active analytical thinking, problem-solving, alertness, and processing of external sensory inputs.',
    benefits: ['Cognitive reasoning & alertness', 'Analytical problem solving', 'High energy & mental drive'],
    colorClass: 'amber',
    glowColor: '#f59e0b'
  },
  {
    id: 'gamma',
    name: 'Gamma',
    minFreq: 30,
    maxFreq: 50,
    defaultBeat: 40.0,
    description: 'High-frequency states linked to peak brain integration, creative epiphanies, and hyper-sensory clarity.',
    benefits: ['Peak mental performance', 'High synergy cognitive binding', 'Intense burst recall & epiphanies'],
    colorClass: 'violet',
    glowColor: '#8b5cf6'
  }
];

export interface CarrierPreset {
  freq: number;
  label: string;
  description: string;
}

export const CARRIER_PRESETS: CarrierPreset[] = [
  { freq: 174, label: '174 Hz', description: 'Foundation & physical pain relief' },
  { freq: 285, label: '285 Hz', description: 'Tissue regeneration & field alignment' },
  { freq: 396, label: '396 Hz', description: 'Liberate guilt, anxiety, & trauma' },
  { freq: 417, label: '417 Hz', description: 'Undoing blockages, facilitating change' },
  { freq: 432, label: '432 Hz', description: 'Harmonic natural tuning (Earth frequency)' },
  { freq: 528, label: '528 Hz', description: 'DNA Repair, cellular energy & love frequency' },
  { freq: 639, label: '639 Hz', description: 'Harmonize relational bounds' },
  { freq: 741, label: '741 Hz', description: 'Intuition, cognitive purification' },
  { freq: 852, label: '852 Hz', description: 'Awakening high spiritual order' },
  { freq: 963, label: '963 Hz', description: 'Pure cosmic alignment' }
];

export const PRESET_LIST: Preset[] = [
  {
    name: 'Astral Plane Astral Projection',
    leftFreq: 96,
    rightFreq: 100, // 4Hz Theta binaural with 100 Hz deep carrier
    noiseType: 'brown',
    noiseVolume: 0.15,
    oscType: 'sine',
    description: 'Gateway state of deep Theta relaxation designed for lucid dreaming or transcendental meditation.'
  },
  {
    name: 'Deep Delta Rest',
    leftFreq: 120,
    rightFreq: 122.5, // 2.5Hz Delta with 120Hz sub-bass carrier
    noiseType: 'pink',
    noiseVolume: 0.20,
    oscType: 'sine',
    description: 'Subtle healing vibration to calm the active central nervous system for deep, refreshing sleep.'
  },
  {
    name: 'Solfeggio Manifestation',
    leftFreq: 524,
    rightFreq: 532, // 8Hz Alpha with 528Hz Solfeggio carrier (524 & 532 wrap it!)
    noiseType: 'none',
    noiseVolume: 0,
    oscType: 'sine',
    description: 'Pure, focused alpha entrainment resting on the majestic 528Hz center of transformation.'
  },
  {
    name: 'Peak Focus & Study Flow',
    leftFreq: 220,
    rightFreq: 230, // 10Hz Alpha with 220Hz alert carrier (highly responsive)
    noiseType: 'brown',
    noiseVolume: 0.10,
    oscType: 'triangle',
    description: 'Utilizes a gentle triangle waveform with low brown noise to completely block distractions.'
  },
  {
    name: 'Epiphany Integration',
    leftFreq: 100,
    rightFreq: 140, // 40Hz Gamma with 120Hz carrier centroid
    noiseType: 'white',
    noiseVolume: 0.05,
    oscType: 'sine',
    description: 'Fosters high hemispherical synergy and insight recall through Gamma entrainment.'
  }
];
