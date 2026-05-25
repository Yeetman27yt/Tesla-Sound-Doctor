import { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  Headphones, 
  Sparkles, 
  BookOpen, 
  Volume2, 
  VolumeX, 
  Award,
  AlertCircle,
  HelpCircle,
  X,
  Compass
} from 'lucide-react';

import { audioInstance } from './lib/audioManager';
import { BRAINWAVE_STATES, CARRIER_PRESETS } from './lib/constants';
import { BrainwaveState, NoiseType, OscillatorType, Preset } from './types';

// Import modular subcomponents
import Visualizer from './components/Visualizer';
import FrequencyControls from './components/FrequencyControls';
import BrainwaveSelector from './components/BrainwaveSelector';
import AmbientSoundMixer from './components/AmbientSoundMixer';
import SessionTimer from './components/SessionTimer';

export default function App() {
  // 1. Initialize core entrainment frequencies from localStorage (with prudent defaults)
  const [leftFreq, setLeftFreq] = useState<number>(() => {
    const saved = localStorage.getItem('hemi_sync_left_freq');
    return saved ? parseFloat(saved) : 215.0; // 215Hz Lefthand
  });

  const [rightFreq, setRightFreq] = useState<number>(() => {
    const saved = localStorage.getItem('hemi_sync_right_freq');
    return saved ? parseFloat(saved) : 225.0; // 225Hz Righthand -> 10Hz Alpha beat
  });

  const [oscType, setOscillatorType] = useState<OscillatorType>(() => {
    const saved = localStorage.getItem('hemi_sync_osc_type');
    return (saved as OscillatorType) || 'sine';
  });

  const [masterVolume, setMasterVolume] = useState<number>(() => {
    const saved = localStorage.getItem('hemi_sync_master_vol');
    return saved ? parseFloat(saved) : 0.25;
  });

  const [leftVol, setLeftVol] = useState<number>(1.0);
  const [rightVol, setRightVol] = useState<number>(1.0);

  const [noiseType, setNoiseType] = useState<NoiseType>(() => {
    const saved = localStorage.getItem('hemi_sync_noise_type');
    return (saved as NoiseType) || 'none';
  });

  const [noiseVolume, setNoiseVolume] = useState<number>(() => {
    const saved = localStorage.getItem('hemi_sync_noise_vol');
    return saved ? parseFloat(saved) : 0.08;
  });

  const [isLinked, setIsLinked] = useState<boolean>(() => {
    const saved = localStorage.getItem('hemi_sync_is_linked');
    return saved === 'true';
  });

  // 2. Auxiliary Operational States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [showCompletionMessage, setShowCompletionMessage] = useState<boolean>(false);

  // Timer states
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [initialDuration, setInitialDuration] = useState<number>(0);

  // Save states to localStorage on change
  useEffect(() => {
    localStorage.setItem('hemi_sync_left_freq', leftFreq.toString());
    localStorage.setItem('hemi_sync_right_freq', rightFreq.toString());
    localStorage.setItem('hemi_sync_osc_type', oscType);
    localStorage.setItem('hemi_sync_master_vol', masterVolume.toString());
    localStorage.setItem('hemi_sync_noise_type', noiseType);
    localStorage.setItem('hemi_sync_noise_vol', noiseVolume.toString());
    localStorage.setItem('hemi_sync_is_linked', isLinked.toString());
  }, [leftFreq, rightFreq, oscType, masterVolume, noiseType, noiseVolume, isLinked]);

  // Handle master play state safely, sync parameters
  const handleTogglePlay = async () => {
    if (isPlaying) {
      audioInstance.stop();
      setIsPlaying(false);
    } else {
      setShowCompletionMessage(false);
      const success = await audioInstance.start();
      if (success) {
        setIsPlaying(true);
        // Sync parameters immediately after node activation
        audioInstance.updateFrequencies(leftFreq, rightFreq);
        audioInstance.setOscillatorType(oscType);
        audioInstance.setMasterVolume(isMuted ? 0 : masterVolume);
        audioInstance.setNoiseSettings(noiseType, noiseVolume);
      }
    }
  };

  // Perform dynamic parameter modifications when elements shift in React
  useEffect(() => {
    if (isPlaying) {
      audioInstance.updateFrequencies(leftFreq, rightFreq);
    }
  }, [leftFreq, rightFreq, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      audioInstance.setOscillatorType(oscType);
    }
  }, [oscType, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      audioInstance.setMasterVolume(isMuted ? 0 : masterVolume);
    }
  }, [masterVolume, isMuted, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      audioInstance.setNoiseSettings(noiseType, noiseVolume);
    }
  }, [noiseType, noiseVolume, isPlaying]);

  // Precise timer ticker effect
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && initialDuration > 0 && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Count down has reached ultimate end! Execute serene shutdown
            audioInstance.stop();
            setIsPlaying(false);
            setShowCompletionMessage(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, initialDuration, timeRemaining]);

  // 3. Mathematical adjustments helper APIs for Hemi-Sync
  const currentBeat = Math.abs(leftFreq - rightFreq);
  const currentCarrier = (leftFreq + rightFreq) / 2;

  // Track closest brainwave entrainment state
  let activeState = BRAINWAVE_STATES.find(s => currentBeat >= s.minFreq && currentBeat <= s.maxFreq);
  if (!activeState) {
    if (currentBeat < 0.5) activeState = BRAINWAVE_STATES[0]; // Delta
    else activeState = BRAINWAVE_STATES[4]; // Gamma
  }

  // Adjusts left and right frequencies around current carrier to construct a precise beat differential
  const handleSetBrainwaveBeat = (beatHz: number) => {
    const carrier = currentCarrier;
    const newLeft = Number((carrier - beatHz / 2).toFixed(1));
    const newRight = Number((carrier + beatHz / 2).toFixed(1));
    setLeftFreq(Math.max(20, newLeft));
    setRightFreq(Math.min(1200, newRight));
  };

  // Re-centers both left and right frequencies onto a target Solfeggio carrier, keeping current beat differential absolute
  const handleSetCarrierFrequency = (carrierHz: number) => {
    const beat = currentBeat;
    const newLeft = Number((carrierHz - beat / 2).toFixed(1));
    const newRight = Number((carrierHz + beat / 2).toFixed(1));
    setLeftFreq(Math.max(20, newLeft));
    setRightFreq(Math.min(1200, newRight));
  };

  const handleApplyPreset = (preset: Preset) => {
    setLeftFreq(preset.leftFreq);
    setRightFreq(preset.rightFreq);
    setNoiseType(preset.noiseType);
    setNoiseVolume(preset.noiseVolume);
    setOscillatorType(preset.oscType);
    setIsLinked(true); // Default locks presets
  };

  const handleSetTimer = (minutes: number) => {
    if (minutes === 0) {
      setTimeRemaining(0);
      setInitialDuration(0);
    } else {
      const secs = minutes * 60;
      setTimeRemaining(secs);
      setInitialDuration(secs);
    }
    setShowCompletionMessage(false);
  };

  const handleStopTimer = () => {
    setTimeRemaining(0);
    setInitialDuration(0);
  };

  const adjustFreq = (channel: 'left' | 'right', delta: number) => {
    const MIN_FREQ = 20;
    const MAX_FREQ = 1200;
    if (channel === 'left') {
      const target = Math.min(MAX_FREQ, Math.max(MIN_FREQ, Number((leftFreq + delta).toFixed(1))));
      if (isLinked) {
        const diff = rightFreq - leftFreq;
        setLeftFreq(target);
        const newRight = target + diff;
        if (newRight >= MIN_FREQ && newRight <= MAX_FREQ) {
          setRightFreq(newRight);
        }
      } else {
        setLeftFreq(target);
      }
    } else {
      const target = Math.min(MAX_FREQ, Math.max(MIN_FREQ, Number((rightFreq + delta).toFixed(1))));
      setRightFreq(target);
    }
  };

  const handleLeftSlider = (val: number) => {
    const MIN_FREQ = 20;
    const MAX_FREQ = 1200;
    if (isLinked) {
      const diff = rightFreq - leftFreq;
      setLeftFreq(val);
      const newRight = val + diff;
      if (newRight >= MIN_FREQ && newRight <= MAX_FREQ) {
        setRightFreq(newRight);
      }
    } else {
      setLeftFreq(val);
    }
  };

  const swapFrequencies = () => {
    const temp = leftFreq;
    setLeftFreq(rightFreq);
    setRightFreq(temp);
  };

  const WAVE_OPTIONS: { type: OscillatorType; label: string; desc: string }[] = [
    { type: 'sine', label: 'Sine Wave', desc: 'Pure, medical binaural standard' },
    { type: 'triangle', label: 'Triangle', desc: 'Symmetric harmonic warmth' },
    { type: 'square', label: 'Square Wave', desc: 'Complex bright focus' },
    { type: 'sawtooth', label: 'Sawtooth', desc: 'Aggressive sensory level' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-300 font-sans selection:bg-sky-500/20 selection:text-sky-200 relative overflow-x-hidden flex flex-col">
      
      {/* Decorative Aura Background */}
      <div 
        className="absolute top-[-250px] left-1/2 -translate-x-1/2 w-[850px] h-[550px] rounded-full opacity-15 pointer-events-none transition-all duration-1000 blur-3d aurora-glow"
        style={{ background: `radial-gradient(circle, ${activeState.glowColor} 0%, rgba(11,14,20,0) 70%)` }}
      />

      {/* Header Section */}
      <header className="border-b border-slate-800 bg-[#0F1218]/80 backdrop-blur-xl relative z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-sky-500 shadow-[0_0_15px_rgba(56,189,248,0.4)] flex items-center justify-center">
              <div className="w-4 h-0.5 bg-white rounded-full"></div>
            </div>
            <div>
              <h1 className="text-base font-display font-semibold tracking-widest text-white uppercase">Auralis <span className="text-sky-500 font-light">v1.2</span></h1>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">Solfeggio & Binaural Synthesizer</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[9px] uppercase tracking-tighter text-slate-500">Engine Status</span>
              <span className="text-xs text-emerald-400 font-mono">CALIBRATED</span>
            </div>

            <div className="flex items-center gap-3">
              {/* Informational Guidelines Modal Activator */}
              <button
                onClick={() => setShowGuide(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 border border-slate-800 bg-slate-900 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                id="science-guide-trigger"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span>THE SCIENCE</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Core Desktop-first Grid View */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* 1. LEFT EAR CHANNEL (col-span-3) */}
        <section className="lg:col-span-3 flex flex-col justify-between p-6 bg-[#151921] rounded-3xl border border-slate-800/80 shadow-md">
          <div className="flex flex-col gap-5">
            <div className="flex justify-between items-center">
              <h2 className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold font-mono">Left Ear Ch_A</h2>
              <div className="flex items-center gap-1 bg-black/30 px-2 py-0.5 rounded border border-slate-850">
                <input
                  type="number"
                  value={leftFreq}
                  onChange={(e) => handleLeftSlider(Math.min(1200, Math.max(20, Number(e.target.value))))}
                  className="w-14 bg-transparent text-right text-xs font-mono text-sky-400 focus:outline-none"
                  id="left-freq-num"
                />
                <span className="text-[10px] font-mono text-slate-500">Hz</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5 py-4">
              <span className="text-5xl font-mono font-medium text-white tracking-tighter">{leftFreq.toFixed(1)}</span>
              <span className="text-[10px] text-sky-400 uppercase tracking-widest font-mono font-bold">Hertz</span>
            </div>

            {/* Slider */}
            <div className="flex flex-col gap-3 py-1">
              <input
                type="range"
                min={20}
                max={600}
                step={0.5}
                value={leftFreq <= 600 ? leftFreq : 600}
                onChange={(e) => handleLeftSlider(Number(e.target.value))}
                className="w-full accent-sky-450 h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                id="left-slider-main"
              />
              {leftFreq > 600 && (
                <input
                  type="range"
                  min={600}
                  max={1200}
                  step={1}
                  value={leftFreq}
                  onChange={(e) => handleLeftSlider(Number(e.target.value))}
                  className="w-full accent-sky-450 h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                  id="left-slider-extended"
                />
              )}
              <div className="flex justify-between text-[9px] text-slate-600 font-mono uppercase">
                <span>20 Hz</span>
                <span>1200 Hz</span>
              </div>
            </div>

            {/* Fine Tuning Buttons */}
            <div className="flex flex-col gap-1.5 border-t border-slate-800/50 pt-4">
              <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Fine Calibration</span>
              <div className="grid grid-cols-6 gap-1 text-[10px] font-mono">
                <button onClick={() => adjustFreq('left', -10)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">-10</button>
                <button onClick={() => adjustFreq('left', -1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">-1</button>
                <button onClick={() => adjustFreq('left', -0.1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">-0.1</button>
                <button onClick={() => adjustFreq('left', +0.1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">+0.1</button>
                <button onClick={() => adjustFreq('left', +1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">+1</button>
                <button onClick={() => adjustFreq('left', +10)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">+10</button>
              </div>
            </div>
          </div>

          {/* Left Balance Vol */}
          <div className="flex gap-2.5 items-center mt-6 border-t border-slate-800/50 pt-4">
            <Volume2 className="w-3.5 h-3.5 text-slate-500" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={leftVol}
              onChange={(e) => setLeftVol(Number(e.target.value))}
              className="w-full accent-sky-400 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
              id="left-gain"
            />
            <span className="text-[9px] font-mono text-slate-500 w-6 text-right">{(leftVol * 100).toFixed(0)}%</span>
          </div>
        </section>

        {/* 2. CENTER CONTROL/VISUALIZER (col-span-6) */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Visualizer Frame */}
          <Visualizer 
            leftFreq={leftFreq} 
            rightFreq={rightFreq} 
            isPlaying={isPlaying} 
            activeState={activeState} 
          />

          {/* Differential Display & Sinks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Symmetrical Differential Readout */}
            <div className="bg-[#0f1218] rounded-2xl border border-slate-800/60 p-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <span className="text-[10px] uppercase tracking-[0.25em] text-slate-500 mb-1.5 font-mono">Differential Freq</span>
              <span className="text-5xl font-mono text-sky-400 font-bold drop-shadow-[0_0_12px_rgba(56,189,248,0.25)]">
                {currentBeat.toFixed(1)} <span className="text-xs font-normal text-slate-600">Hz</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 mt-2 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full font-medium">
                {activeState.name} Resonance
              </span>
            </div>

            {/* Synchronization Connection Actions */}
            <div className="bg-[#151921] rounded-2xl border border-slate-800/60 p-5 flex flex-col justify-between gap-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/30">
                <span className="text-[10px] font-mono text-slate-500 uppercase">Coupling Controls</span>
                <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-400' : 'bg-slate-600'}`} />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleTogglePlay}
                  className={`flex-1 py-2 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    isPlaying
                      ? 'bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-400'
                      : 'bg-sky-500/10 hover:bg-sky-500/15 border border-sky-500/40 text-sky-400 cursor-pointer'
                  }`}
                  id="center-play-toggle"
                >
                  {isPlaying ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-red-400 stroke-none animate-pulse" />
                      <span>STOP</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-sky-400 stroke-none" />
                      <span>START</span>
                    </>
                  )}
                </button>

                {/* Symmetrical Lock Button */}
                <button
                  onClick={() => setIsLinked(!isLinked)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono border transition-all ${
                    isLinked 
                      ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' 
                      : 'bg-slate-900 text-slate-500 border-slate-800 hover:bg-slate-800'
                  }`}
                  title={isLinked ? 'Unlink channels to edit separately' : 'Link channels together'}
                  id="center-link-toggle"
                >
                  {isLinked ? 'LOCKED' : 'UNLINK'}
                </button>
              </div>

              {/* Master Volume Strip */}
              <div className="flex items-center gap-2 bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-slate-850">
                <button onClick={() => setIsMuted(!isMuted)} className="text-slate-500 hover:text-white transition-colors">
                  {isMuted || masterVolume === 0 ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-sky-400" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={0.8}
                  step={0.02}
                  value={isMuted ? 0 : masterVolume}
                  onChange={(e) => {
                    setMasterVolume(Number(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  className="w-full h-1 bg-slate-850 accent-sky-400 rounded cursor-pointer"
                  id="center-master-vol"
                />
              </div>

            </div>

          </div>

          {/* Quick carrier signal waveform presets */}
          <div className="bg-[#151921] border border-slate-800/80 p-5 rounded-3xl flex flex-col gap-3">
            <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">Carrier Waveform Generator</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WAVE_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  onClick={() => setOscillatorType(opt.type)}
                  className={`py-2 px-3 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                    oscType === opt.type
                      ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                      : 'bg-[#0f1218]/50 border-slate-850 hover:bg-slate-800 text-slate-400'
                  }`}
                  id={`carrier-osc-${opt.type}`}
                >
                  <span className="text-xs font-mono font-medium capitalize">{opt.label}</span>
                  <span className="text-[9px] opacity-40 truncate">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Brainwave state indicators + presets and solfeggio */}
          <BrainwaveSelector
            currentLeftFreq={leftFreq}
            currentRightFreq={rightFreq}
            activeBrainwave={activeState}
            onApplyPreset={handleApplyPreset}
            onSetBrainwaveBeat={handleSetBrainwaveBeat}
            onSetCarrierFrequency={handleSetCarrierFrequency}
          />

          {/* Ambience Mixer sound section */}
          <AmbientSoundMixer
            noiseType={noiseType}
            noiseVolume={noiseVolume}
            onNoiseTypeChange={(type) => setNoiseType(type)}
            onNoiseVolumeChange={(vol) => setNoiseVolume(vol)}
          />

          {/* Timer Section */}
          <SessionTimer
            timeRemaining={timeRemaining}
            initialDuration={initialDuration}
            isActive={isPlaying}
            onSetTimer={handleSetTimer}
            onStopTimer={handleStopTimer}
          />

          {/* Science Alert */}
          <div className="p-4 rounded-2xl bg-sky-500/5 border border-sky-500/10 flex gap-3 text-xs leading-relaxed text-sky-400/90 font-light">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-sky-400" />
            <div>
              <span className="font-semibold text-white">Prerequisite Headphone Isolation:</span> Independent signal separation in left/right channels is strictly required. Built-in phone/laptop speakers cause physical air mixing, completely dissolving the entrainment effect.
            </div>
          </div>

          {/* Session Complete Notice */}
          {showCompletionMessage && (
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 flex items-start gap-3">
              <Award className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-xs uppercase tracking-wider text-emerald-400 font-semibold font-mono">Session Concluded</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light mt-0.5">
                  Your designated timer has naturally expired and synthesis has gently dissolved. Take a moment to integrate before taking off your headphones.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* 3. RIGHT EAR CHANNEL (col-span-3) */}
        <section className="lg:col-span-3 flex flex-col justify-between p-6 bg-[#151921] rounded-3xl border border-slate-800/80 shadow-md">
          <div className="flex flex-col gap-5 text-right">
            <div className="flex justify-between items-center flex-row-reverse">
              <h2 className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold font-mono">Right Ear Ch_B</h2>
              <div className="flex items-center gap-1 bg-black/30 px-2 py-0.5 rounded border border-slate-850 flex-row-reverse">
                <input
                  type="number"
                  value={rightFreq}
                  onChange={(e) => setRightFreq(Math.min(1200, Math.max(20, Number(e.target.value))))}
                  className="w-14 bg-transparent text-left text-xs font-mono text-sky-400 focus:outline-none"
                  id="right-freq-num"
                />
                <span className="text-[10px] font-mono text-slate-500">Hz</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5 py-4">
              <span className="text-5xl font-mono font-medium text-white tracking-tighter">{rightFreq.toFixed(1)}</span>
              <span className="text-[10px] text-sky-400 uppercase tracking-widest font-mono font-bold">Hertz</span>
            </div>

            {/* Slider */}
            <div className="flex flex-col gap-3 py-1 text-left">
              <input
                type="range"
                min={20}
                max={600}
                step={0.5}
                value={rightFreq <= 600 ? rightFreq : 600}
                onChange={(e) => setRightFreq(Number(e.target.value))}
                className="w-full accent-sky-450 h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                id="right-slider-main"
              />
              {rightFreq > 600 && (
                <input
                  type="range"
                  min={600}
                  max={1200}
                  step={1}
                  value={rightFreq}
                  onChange={(e) => setRightFreq(Number(e.target.value))}
                  className="w-full accent-sky-450 h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                  id="right-slider-extended"
                />
              )}
              <div className="flex justify-between text-[9px] text-slate-600 font-mono uppercase">
                <span>20 Hz</span>
                <span>1200 Hz</span>
              </div>
            </div>

            {/* Fine Tuning Buttons */}
            <div className="flex flex-col gap-1.5 border-t border-slate-800/50 pt-4 text-left">
              <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Fine Calibration</span>
              <div className="grid grid-cols-6 gap-1 text-[10px] font-mono">
                <button onClick={() => adjustFreq('right', -10)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">-10</button>
                <button onClick={() => adjustFreq('right', -1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">-1</button>
                <button onClick={() => adjustFreq('right', -0.1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">-0.1</button>
                <button onClick={() => adjustFreq('right', +0.1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">+0.1</button>
                <button onClick={() => adjustFreq('right', +1)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">+1</button>
                <button onClick={() => adjustFreq('right', +10)} className="py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/50">+10</button>
              </div>
            </div>
          </div>

          {/* Right Balance Vol */}
          <div className="flex gap-2.5 items-center mt-6 border-t border-slate-800/50 pt-4">
            <Volume2 className="w-3.5 h-3.5 text-slate-500" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={rightVol}
              onChange={(e) => setRightVol(Number(e.target.value))}
              className="w-full accent-sky-400 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
              id="right-gain"
            />
            <span className="text-[9px] font-mono text-slate-500 w-6 text-right">{(rightVol * 100).toFixed(0)}%</span>
          </div>
        </section>

      </main>

      {/* Instructional Modals - Overlay Science */}
      {showGuide && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6 transition-all">
          <div className="bg-[#151921] border border-slate-800 p-6 sm:p-8 rounded-3xl max-w-2xl w-full flex flex-col gap-5 relative overflow-hidden shadow-2xl">
            
            {/* Soft decorative aura background */}
            <div className="absolute top-[-100px] left-[-100px] w-[300px] h-[300px] rounded-full bg-sky-500/5 blur-3xl pointer-events-none" />

            <div className="flex justify-between items-start border-b border-slate-800 pb-4 relative z-10">
              <div className="flex items-center gap-2.5">
                <Compass className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-display font-semibold tracking-wide text-white uppercase">The Science of Hemi-Sync</h3>
              </div>
              <button 
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-white transition-colors cursor-pointer"
                id="close-science-guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4 text-xs leading-relaxed text-slate-400 font-light max-h-[420px] overflow-y-auto pr-2 relative z-10">
              
              <div>
                <h4 className="font-semibold text-white uppercase tracking-wider mb-1.5 text-[11px] text-sky-400">What are Binaural Beats?</h4>
                <p>
                  When the left ear hears a pure tone of 200 Hz and the right ear hears 210 Hz, the auditory cortex integrates these distinct signals. Rather than hearing two tones, the brain synthesizes a third imaginary fluctuating sound—the **Binaural Beat**—resonating at the difference of 10 Hz.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white uppercase tracking-wider mb-1.5 text-[11px] text-indigo-400">Hemispheric Synchronization (Hemi-Sync)</h4>
                <p>
                  Normally, left and right brain hemispheres work in separate electrical bursts. Hemi-Sync induces both hemispheres to synchronize in phase and amplitude at the target frequency, facilitating deep meditative flows, increased cognitive clarity, and spatial-awareness focus.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-[#FFFFFF] uppercase tracking-wider mb-1.5 text-[11px] text-emerald-400">Carrier Waves vs. Target Beats</h4>
                <p>
                  Human ears cannot hear frequencies below 20 Hz (where standard meditation brainwaves reside, such as Alpha or Delta). To circumvent this, we wrap the target beat inside high-frequency **Carrier Waves** (e.g. 432 Hz). The brain filters out the carrier, extracting and synchronization around the low-frequency residual difference.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0F1218]/40">
                <h5 className="font-semibold text-white uppercase tracking-widest text-[10px] mb-2 text-sky-400">Best Optimization Protocols:</h5>
                <ul className="list-disc pl-4 space-y-1.5 text-slate-400">
                  <li>Use high quality over-ear headphones to prevent physical air mixing.</li>
                  <li>Set the volume to a comfortable level. Binaural beats do not need to be loud; a gentle level encourages the brain to naturally lock feedback.</li>
                  <li>Blend Pink or Brown atmosphere cushion inside noisy office settings to shield concentration lines.</li>
                </ul>
              </div>

            </div>

            <div className="flex justify-end border-t border-slate-800 pt-4 relative z-10">
              <button
                onClick={() => setShowGuide(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition-colors cursor-pointer"
              >
                Understood, Return
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer Section */}
      <footer className="border-t border-slate-900 bg-[#07080f] py-6 text-center text-xs text-slate-600 font-light mt-auto relative z-20 font-mono tracking-widest">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex gap-8 uppercase">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              <span>Output: 32-bit Floating Point</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full"></div>
              <span>Sample Rate: 48 kHz</span>
            </div>
          </div>
          <div className="uppercase opacity-50 italic">Neural Sync Technology &copy; 2026</div>
        </div>
      </footer>

    </div>
  );
}
