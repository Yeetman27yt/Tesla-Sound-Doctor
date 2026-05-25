import { Volume, HelpCircle, AudioLines } from 'lucide-react';
import { NoiseType } from '../types';

interface AmbientSoundMixerProps {
  noiseType: NoiseType;
  noiseVolume: number;
  onNoiseTypeChange: (type: NoiseType) => void;
  onNoiseVolumeChange: (vol: number) => void;
}

const NOISE_OPTIONS: { type: NoiseType; label: string; desc: string; color: string }[] = [
  { 
    type: 'none', 
    label: 'Pure Tones', 
    desc: 'Unmasked raw carrier frequencies only. Best for quiet focus.',
    color: 'from-gray-500/20 to-gray-600/5'
  },
  { 
    type: 'white', 
    label: 'White Noise', 
    desc: 'Equal energy across all hertz frequencies. Masking sound details.',
    color: 'from-cyan-500/10 to-indigo-500/5'
  },
  { 
    type: 'pink', 
    label: 'Pink Noise', 
    desc: 'Declinating energy per octave. Balanced waterfall roar.',
    color: 'from-emerald-500/10 to-teal-500/5' 
  },
  { 
    type: 'brown', 
    label: 'Brown Noise', 
    desc: 'Deep low-end focus. Resembles heavy ocean surf or dynamic wind.',
    color: 'from-amber-500/10 to-orange-500/5' 
  },
];

export default function AmbientSoundMixer({
  noiseType,
  noiseVolume,
  onNoiseTypeChange,
  onNoiseVolumeChange,
}: AmbientSoundMixerProps) {

  return (
    <div className="bg-[#151921] border border-slate-800/80 p-6 rounded-3xl flex flex-col gap-5">
      
      {/* Module Header */}
      <div className="flex justify-between items-center pb-3 border-b border-slate-800/40">
        <div className="flex items-center gap-2.5">
          <AudioLines className="w-5 h-5 text-sky-450" id="noise-mixer-icon" />
          <h3 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Atmosphere Noise floor</h3>
        </div>
        <div className="text-[10px] font-mono text-slate-400 bg-slate-950/60 border border-slate-800 py-0.5 px-2 rounded uppercase tracking-wider">
          Status: {noiseType === 'none' ? 'OFFLINE' : `${noiseType.toUpperCase()} ONLINE`}
        </div>
      </div>

      {/* Noise Atmosphere Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        {NOISE_OPTIONS.map((opt) => {
          const isActive = noiseType === opt.type;
          return (
            <button
              key={opt.type}
              onClick={() => onNoiseTypeChange(opt.type)}
              className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-2 transition-all relative overflow-hidden group cursor-pointer ${
                isActive
                  ? `bg-gradient-to-br ${opt.color} border-sky-500/30 ring-1 ring-sky-500/10`
                  : 'bg-slate-900/40 border-slate-800/50 hover:bg-slate-800'
              }`}
              id={`noise-mixer-preset-${opt.type}`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-xs font-mono font-bold ${isActive ? 'text-white' : 'text-slate-400'}`}>
                  {opt.label}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-450" />
                )}
              </div>
              <p className="text-[10px] text-slate-500 font-light leading-relaxed">
                {opt.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Dynamic Noise Volume Slider */}
      {noiseType !== 'none' && (
        <div className="flex flex-col gap-2 p-4 rounded-xl bg-slate-900/50 border border-slate-800/60 transition-all">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-1.5">
              <Volume className="w-3.5 h-3.5" /> Ambiance Floor Gain
            </span>
            <span className="text-xs font-mono text-sky-450 font-medium">
              {(noiseVolume * 100).toFixed(0)}%
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[10px] font-mono text-slate-600">SILENT</span>
            <input
              type="range"
              min={0}
              max={0.5} // Clamp relative ceiling to prevent blowing ears
              step={0.01}
              value={noiseVolume}
              onChange={(e) => onNoiseVolumeChange(Number(e.target.value))}
              className="w-full h-1 accent-sky-400 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              id="noise-vol-slider"
            />
            <span className="text-[10px] font-mono text-slate-600">DENSE</span>
          </div>
        </div>
      )}

    </div>
  );
}
