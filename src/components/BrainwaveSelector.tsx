import { Brain, Sparkles, Compass } from 'lucide-react';
import { BRAINWAVE_STATES, CARRIER_PRESETS, PRESET_LIST } from '../lib/constants';
import { BrainwaveState, Preset } from '../types';

interface BrainwaveSelectorProps {
  currentLeftFreq: number;
  currentRightFreq: number;
  activeBrainwave: BrainwaveState;
  onApplyPreset: (preset: Preset) => void;
  onSetBrainwaveBeat: (beatHz: number) => void;
  onSetCarrierFrequency: (carrierHz: number) => void;
}

export default function BrainwaveSelector({
  currentLeftFreq,
  currentRightFreq,
  activeBrainwave,
  onApplyPreset,
  onSetBrainwaveBeat,
  onSetCarrierFrequency,
}: BrainwaveSelectorProps) {

  const actualBeat = Math.abs(currentLeftFreq - currentRightFreq);
  const currentCarrier = (currentLeftFreq + currentRightFreq) / 2;

  // Colors mapping for styles
  const colorMap: Record<string, { bg: string; text: string; border: string; bgActive: string }> = {
    emerald: {
      bg: 'bg-emerald-500/5',
      text: 'text-emerald-400',
      border: 'border-emerald-500/20',
      bgActive: 'bg-emerald-500/20 border-emerald-400'
    },
    indigo: {
      bg: 'bg-indigo-500/5',
      text: 'text-indigo-400',
      border: 'border-indigo-500/20',
      bgActive: 'bg-indigo-500/10 border-indigo-400'
    },
    cyan: {
      bg: 'bg-cyan-500/5',
      text: 'text-cyan-400',
      border: 'border-cyan-500/20',
      bgActive: 'bg-cyan-500/10 border-cyan-400'
    },
    amber: {
      bg: 'bg-amber-500/5',
      text: 'text-amber-400',
      border: 'border-amber-500/20',
      bgActive: 'bg-amber-500/10 border-amber-400'
    },
    violet: {
      bg: 'bg-violet-500/5',
      text: 'text-violet-400',
      border: 'border-violet-500/20',
      bgActive: 'bg-violet-500/10 border-violet-400'
    }
  };

  const activeColors = colorMap[activeBrainwave.colorClass] || colorMap.indigo;

  return (
    <div className="flex flex-col gap-6">

      {/* 1. BRAINWAVE STATE ENTRAINMENT SELECTOR */}
      <div className="bg-[#151921] border border-slate-800/80 p-6 rounded-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800/40">
          <Brain className="w-5 h-5 text-sky-450" id="brainwave-selector-icon" />
          <h3 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Brainwave Sync States</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {BRAINWAVE_STATES.map((state) => {
            const isSelected = state.id === activeBrainwave.id;
            const colors = colorMap[state.colorClass] || colorMap.indigo;
            return (
              <button
                key={state.id}
                onClick={() => onSetBrainwaveBeat(state.defaultBeat)}
                className={`p-3.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  isSelected
                    ? colors.bgActive + ' ring-1 ring-sky-550/20'
                    : 'bg-slate-900/40 border-slate-800/50 hover:bg-slate-800 hover:border-slate-700'
                }`}
                id={`brainwave-state-btn-${state.id}`}
              >
                <span className={`text-xs font-mono font-bold tracking-wide uppercase ${isSelected ? colors.text : 'text-slate-400'}`}>
                  {state.name}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {state.minFreq}-{state.maxFreq} Hz
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Brainwave State Benefits Cards */}
        <div className={`mt-2 p-4 rounded-2xl border transition-all duration-300 ${activeColors.bg} ${activeColors.border}`}>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h4 className={`text-sm font-semibold tracking-wide uppercase ${activeColors.text}`}>
                {activeBrainwave.name} Mental State
              </h4>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800">
                Target: {actualBeat.toFixed(1)} Hz Sync
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              {activeBrainwave.description}
            </p>
            <div className="mt-3 flex flex-col gap-1.5 border-t border-slate-800 pt-3">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Resonating Benefits:</span>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
                {activeBrainwave.benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-slate-300 font-light">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400 mt-0.5 shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SOLFEGGIO CARRIER RESONANCE SELECTOR */}
      <div className="bg-[#151921] border border-slate-800/80 p-6 rounded-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800/40">
          <Compass className="w-5 h-5 text-emerald-400" id="carrier-presets-icon" />
          <h3 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Solfeggio Carrier Presets</h3>
        </div>
        
        <p className="text-xs text-slate-400 font-light">
          Solfeggio frequencies are natural harmonic carrier vibrations. Centering your carrier wave on these points blends sacred math with precise hemispherical beat entrainment.
        </p>

        <div className="grid grid-cols-2 py-0.5 sm:grid-cols-5 gap-2">
          {CARRIER_PRESETS.map((p) => {
            const isCurrent = Math.abs(currentCarrier - p.freq) < 0.5;
            return (
              <button
                key={p.freq}
                onClick={() => onSetCarrierFrequency(p.freq)}
                className={`py-2 px-3 rounded-xl border flex flex-col gap-0.5 text-center transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                    : 'bg-slate-900/40 border-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white'
                }`}
                title={p.description}
                id={`solfeggio-preset-${p.freq}`}
              >
                <span className="text-xs font-mono font-semibold">{p.freq}</span>
                <span className="text-[9px] text-slate-500 truncate capitalize">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. INTEGRATIVE MEDITATION PRESETS */}
      <div className="bg-[#151921] border border-slate-800/80 p-6 rounded-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800/40">
          <Sparkles className="w-5 h-5 text-sky-450" id="integration-presets-icon" />
          <h3 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Integrative Mind Presets</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRESET_LIST.map((preset) => {
            const presetBeat = Math.abs(preset.leftFreq - preset.rightFreq);
            return (
              <button
                key={preset.name}
                onClick={() => onApplyPreset(preset)}
                className="p-4 rounded-2xl border border-slate-800/60 bg-slate-900/25 hover:bg-slate-800/60 hover:border-slate-700 transition-all text-left flex flex-col gap-2 group cursor-pointer"
                id={`preset-btn-${preset.name.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <div className="flex justify-between items-center w-full">
                  <h5 className="text-xs font-semibold text-white group-hover:text-sky-400 transition-colors uppercase tracking-wider">{preset.name}</h5>
                  <span className="text-[9px] font-mono bg-slate-950/60 px-1.5 py-0.5 rounded text-slate-500 group-hover:text-sky-300 transition-colors border border-slate-800">
                    {presetBeat.toFixed(1)} Hz {preset.oscType}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-light line-clamp-2">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
