import { Sliders, Volume2, Link, Link2Off, RefreshCw } from 'lucide-react';
import { OscillatorType } from '../types';

interface FrequencyControlsProps {
  leftFreq: number;
  rightFreq: number;
  oscType: OscillatorType;
  leftVol: number;
  rightVol: number;
  isLinked: boolean;
  onLeftFreqChange: (val: number) => void;
  onRightFreqChange: (val: number) => void;
  onOscTypeChange: (type: OscillatorType) => void;
  onLeftVolChange: (val: number) => void;
  onRightVolChange: (val: number) => void;
  setIsLinked: (linked: boolean) => void;
}

const WAVE_OPTIONS: { type: OscillatorType; label: string; desc: string }[] = [
  { type: 'sine', label: 'Sine Wave', desc: 'Symmetric, pure, medical binaural standard' },
  { type: 'triangle', label: 'Triangle', desc: 'Softer, rich undertones, harmonic warmth' },
  { type: 'square', label: 'Square Wave', desc: 'Complex, bright harmonics, retro focus' },
  { type: 'sawtooth', label: 'Sawtooth', desc: 'Aggressive density, sensory activation' },
];

export default function FrequencyControls({
  leftFreq,
  rightFreq,
  oscType,
  leftVol,
  rightVol,
  isLinked,
  onLeftFreqChange,
  onRightFreqChange,
  onOscTypeChange,
  onLeftVolChange,
  onRightVolChange,
  setIsLinked,
}: FrequencyControlsProps) {

  // Safety boundaries for human hearing binaural setups
  const MIN_FREQ = 20;
  const MAX_FREQ = 1200;

  const handleLeftSlider = (val: number) => {
    if (isLinked) {
      const diff = rightFreq - leftFreq;
      onLeftFreqChange(val);
      const newRight = val + diff;
      if (newRight >= MIN_FREQ && newRight <= MAX_FREQ) {
        onRightFreqChange(newRight);
      }
    } else {
      onLeftFreqChange(val);
    }
  };

  const handleRightSlider = (val: number) => {
    onRightFreqChange(val);
  };

  const adjustFreq = (channel: 'left' | 'right', delta: number) => {
    if (channel === 'left') {
      const target = Math.min(MAX_FREQ, Math.max(MIN_FREQ, Number((leftFreq + delta).toFixed(1))));
      handleLeftSlider(target);
    } else {
      const target = Math.min(MAX_FREQ, Math.max(MIN_FREQ, Number((rightFreq + delta).toFixed(1))));
      handleRightSlider(target);
    }
  };

  const swapFrequencies = () => {
    const temp = leftFreq;
    onLeftFreqChange(rightFreq);
    onRightFreqChange(temp);
  };

  return (
    <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl flex flex-col gap-6">
      
      {/* Module Title / Header */}
      <div className="flex justify-between items-center pb-4 border-b border-white/[0.04]">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-5 h-5 text-cyan-400" id="frequency-sliders-icon" />
          <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Stereo Signal Generator</h3>
        </div>
        <div className="flex gap-2">
          {/* Symmetrical Lock Button */}
          <button
            onClick={() => setIsLinked(!isLinked)}
            className={`flex items-center gap-1.5 px-3 py-1.2 rounded-lg text-xs font-mono border transition-all ${
              isLinked 
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-cyan-500/5' 
                : 'bg-white/5 text-white/40 border-white/5 hover:bg-white/10 hover:text-white/70'
            }`}
            title={isLinked ? 'Unlink channels to edit separately' : 'Link channels together to shift both simultaneously'}
            id="channel-link-button"
          >
            {isLinked ? (
              <>
                <Link className="w-3.5 h-3.5" />
                <span>LINKED</span>
              </>
            ) : (
              <>
                <Link2Off className="w-3.5 h-3.5" />
                <span>UNLINKED</span>
              </>
            )}
          </button>

          {/* Symmetrical Swap Icon */}
          <button
            onClick={swapFrequencies}
            className="p-1.5 rounded-lg border border-white/5 bg-white/5 justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            title="Swap left/right ear frequencies"
            id="frequency-swap-button"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Stereo Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* LEFT EAR CONTROLS */}
        <div className="flex flex-col gap-4 p-4 rounded-xl bg-black/20 border border-white/[0.03]">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono tracking-widest text-white/40 uppercase">Channel A (Left Speaker)</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={leftFreq}
                onChange={(e) => handleLeftSlider(Math.min(MAX_FREQ, Math.max(MIN_FREQ, Number(e.target.value))))}
                className="w-20 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-right text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500/50"
                id="left-freq-numeric-input"
              />
              <span className="text-[10px] font-mono text-white/40">Hz</span>
            </div>
          </div>
          
          {/* Main Giant Freq Display */}
          <div className="text-center py-2">
            <div className="text-4xl font-sans tracking-tight text-white font-light">
              {leftFreq.toFixed(1)} <span className="text-xs font-mono text-white/30">Hz</span>
            </div>
          </div>

          {/* Slider input */}
          <div className="flex flex-col gap-2">
            <input
              type="range"
              min={MIN_FREQ}
              max={600} // Custom focus sweep for finer control under 600Hz
              step={0.5}
              value={leftFreq <= 600 ? leftFreq : 600}
              onChange={(e) => handleLeftSlider(Number(e.target.value))}
              className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
              id="left-frequency-slider"
            />
            {/* Range fine-tuning overflow */}
            {leftFreq > 600 && (
              <input
                type="range"
                min={600}
                max={MAX_FREQ}
                step={1}
                value={leftFreq}
                onChange={(e) => handleLeftSlider(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                id="left-frequency-slider-extended"
              />
            )}
          </div>

          {/* Fine Tuning Grid */}
          <div className="grid grid-cols-6 gap-1 mt-1 text-[10px] font-mono">
            <button onClick={() => adjustFreq('left', -10)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">-10</button>
            <button onClick={() => adjustFreq('left', -1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">-1</button>
            <button onClick={() => adjustFreq('left', -0.1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">-0.1</button>
            <button onClick={() => adjustFreq('left', +0.1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">+0.1</button>
            <button onClick={() => adjustFreq('left', +1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">+1</button>
            <button onClick={() => adjustFreq('left', +10)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">+10</button>
          </div>

          {/* Left balance gain */}
          <div className="flex gap-2.5 items-center mt-2 border-t border-white/[0.04] pt-2.5">
            <Volume2 className="w-3.5 h-3.5 text-white/30" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={leftVol}
              onChange={(e) => onLeftVolChange(Number(e.target.value))}
              className="w-full accent-emerald-400/80 h-1 bg-white/5 rounded-lg appearance-none cursor-pointer"
              id="left-gain-balances"
            />
            <span className="text-[9px] font-mono text-white/30 w-6 text-right">{(leftVol * 100).toFixed(0)}%</span>
          </div>

        </div>

        {/* RIGHT EAR CONTROLS */}
        <div className="flex flex-col gap-4 p-4 rounded-xl bg-black/20 border border-white/[0.03]">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono tracking-widest text-white/40 uppercase">Channel B (Right Speaker)</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={rightFreq}
                onChange={(e) => handleRightSlider(Math.min(MAX_FREQ, Math.max(MIN_FREQ, Number(e.target.value))))}
                className="w-20 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-right text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500/50"
                id="right-freq-numeric-input"
              />
              <span className="text-[10px] font-mono text-white/40">Hz</span>
            </div>
          </div>

          {/* Main Giant Freq Display */}
          <div className="text-center py-2">
            <div className="text-4xl font-sans tracking-tight text-white font-light">
              {rightFreq.toFixed(1)} <span className="text-xs font-mono text-white/30">Hz</span>
            </div>
          </div>

          {/* Slider input */}
          <div className="flex flex-col gap-2">
            <input
              type="range"
              min={MIN_FREQ}
              max={600}
              step={0.5}
              value={rightFreq <= 600 ? rightFreq : 600}
              onChange={(e) => handleRightSlider(Number(e.target.value))}
              className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
              id="right-frequency-slider"
            />
            {/* Range fine-tuning overflow */}
            {rightFreq > 600 && (
              <input
                type="range"
                min={600}
                max={MAX_FREQ}
                step={1}
                value={rightFreq}
                onChange={(e) => handleRightSlider(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                id="right-frequency-slider-extended"
              />
            )}
          </div>

          {/* Fine Tuning Grid */}
          <div className="grid grid-cols-6 gap-1 mt-1 text-[10px] font-mono">
            <button onClick={() => adjustFreq('right', -10)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">-10</button>
            <button onClick={() => adjustFreq('right', -1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">-1</button>
            <button onClick={() => adjustFreq('right', -0.1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">-0.1</button>
            <button onClick={() => adjustFreq('right', +0.1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">+0.1</button>
            <button onClick={() => adjustFreq('right', +1)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">+1</button>
            <button onClick={() => adjustFreq('right', +10)} className="py-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">+10</button>
          </div>

          {/* Right balance gain */}
          <div className="flex gap-2.5 items-center mt-2 border-t border-white/[0.04] pt-2.5">
            <Volume2 className="w-3.5 h-3.5 text-white/30" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={rightVol}
              onChange={(e) => onRightVolChange(Number(e.target.value))}
              className="w-full accent-emerald-400/80 h-1 bg-white/5 rounded-lg appearance-none cursor-pointer"
              id="right-gain-balances"
            />
            <span className="text-[9px] font-mono text-white/30 w-6 text-right">{(rightVol * 100).toFixed(0)}%</span>
          </div>

        </div>

      </div>

      {/* Waveform Selector */}
      <div className="flex flex-col gap-2 mt-2">
        <span className="text-xs font-mono tracking-widest text-white/40 uppercase">Carrier Waveform Generator</span>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {WAVE_OPTIONS.map((opt) => (
            <button
              key={opt.type}
              onClick={() => onOscTypeChange(opt.type)}
              className={`p-3.5 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                oscType === opt.type
                  ? 'bg-cyan-500/15 border-cyan-400/40'
                  : 'bg-black/20 border-white/5 hover:bg-white/5 hover:border-white/10'
              }`}
              id={`waveform-option-${opt.type}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono capitalize ${oscType === opt.type ? 'text-cyan-400 font-semibold' : 'text-white/80'}`}>
                  {opt.label}
                </span>
                {oscType === opt.type && (
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                )}
              </div>
              <p className="text-[10px] text-white/30 font-light leading-snug">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
