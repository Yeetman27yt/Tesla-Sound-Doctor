import { Timer, Infinity, RotateCcw, XCircle } from 'lucide-react';

interface SessionTimerProps {
  timeRemaining: number;
  initialDuration: number;
  isActive: boolean;
  onSetTimer: (minutes: number) => void;
  onStopTimer: () => void;
}

export default function SessionTimer({
  timeRemaining,
  initialDuration,
  isActive,
  onSetTimer,
  onStopTimer,
}: SessionTimerProps) {

  // Helper to format minutes/seconds into structured display
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    
    const hPart = h > 0 ? `${h}:` : '';
    const mPart = m.toString().padStart(2, '0');
    const sPart = s.toString().padStart(2, '0');
    
    return `${hPart}${mPart}:${sPart}`;
  };

  const hasActiveTimer = initialDuration > 0;
  const progressPercent = hasActiveTimer ? ((initialDuration - timeRemaining) / initialDuration) * 100 : 0;

  const timerOptions = [
    { label: '10 Min', value: 10 },
    { label: '20 Min', value: 20 },
    { label: '30 Min', value: 30 },
    { label: '45 Min', value: 45 },
    { label: '60 Min', value: 60 },
  ];

  return (
    <div className="bg-[#151921] border border-slate-800/80 p-6 rounded-3xl flex flex-col gap-4">
      
      {/* Module Title */}
      <div className="flex justify-between items-center pb-3 border-b border-slate-800/40">
        <div className="flex items-center gap-2.5">
          <Timer className="w-5 h-5 text-sky-450" id="session-timer-icon" />
          <h3 className="text-sm font-semibold text-white tracking-widest uppercase font-mono">Session Interval Timer</h3>
        </div>
        <div className="text-[10px] font-mono text-slate-400 bg-slate-950/60 border border-slate-800 py-0.5 px-2 rounded uppercase tracking-wider">
          Mode: {hasActiveTimer ? 'TIMED INTERVAL' : 'INFINITE FLOW'}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-5 items-center justify-between">
        
        {/* Core Quick Buttons */}
        <div className="flex flex-col gap-2.5 w-full sm:w-auto">
          <span className="text-[10px] font-mono tracking-wider text-slate-500 uppercase">Preset Sessions:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onSetTimer(0)}
              className={`py-2 px-3.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                !hasActiveTimer
                  ? 'bg-sky-500/10 border-sky-400/40 text-sky-300 ring-1 ring-sky-500/10'
                  : 'bg-slate-900/40 border-slate-800/50 text-slate-450 hover:text-white hover:bg-slate-800'
              }`}
              id="infinite-timer-preset"
            >
              <Infinity className="w-3.5 h-3.5" />
              <span>INFINITE</span>
            </button>

            {timerOptions.map((opt) => {
              const matchesSelected = initialDuration === opt.value * 60;
              return (
                <button
                  key={opt.value}
                  onClick={() => onSetTimer(opt.value)}
                  className={`py-2 px-3.5 rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                    matchesSelected
                      ? 'bg-sky-500/15 border-sky-450/40 text-sky-350 ring-1 ring-sky-500/10'
                      : 'bg-slate-900/40 border-slate-800/50 text-slate-450 hover:text-white hover:bg-slate-800'
                  }`}
                  id={`timer-preset-${opt.value}-min`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Visual Timer Display */}
        <div className="flex items-center gap-5 bg-slate-900/50 p-4 rounded-2xl border border-slate-800 w-full sm:w-auto shrink-0 justify-between sm:justify-start">
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Time Remaining</span>
            <div className="text-2xl font-mono text-white font-medium tracking-tight mt-0.5">
              {hasActiveTimer ? formatTime(timeRemaining) : '--:--:--'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveTimer && (
              <button
                onClick={onStopTimer}
                className="p-2 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                title="Cancel timed segment"
                id="cancel-active-timer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
            
            {/* Visual Mini Progress Bar */}
            {hasActiveTimer && (
              <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden shrink-0 border border-slate-850">
                <div 
                  className="h-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-1000" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
