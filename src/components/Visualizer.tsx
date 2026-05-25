import { useEffect, useRef } from 'react';
import { audioInstance } from '../lib/audioManager';
import { BrainwaveState } from '../types';

interface VisualizerProps {
  leftFreq: number;
  rightFreq: number;
  isPlaying: boolean;
  activeState: BrainwaveState;
}

export default function Visualizer({ leftFreq, rightFreq, isPlaying, activeState }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Support high DPI screens
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track visual phase rotation speed based on the beat frequency
    let t = 0;

    const render = () => {
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);

      // Warm minimalist background with delicate grid lines
      ctx.fillStyle = '#0F1218'; // Matches center bg of Sleek Interface
      ctx.fillRect(0, 0, w, h);

      // Draw mathematical grids
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      const gridSpacing = 40;
      for (let x = 0; x < w; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Fetch actual hardware audio waveforms if active
      const analyserData = audioInstance.getAnalyserData();
      const glowColor = activeState.glowColor;

      if (isPlaying && analyserData) {
        // ----------------------------------------------------
        // SECTION 1: Real-time left/right oscilloscopes (subtle background)
        // ----------------------------------------------------
        const { left, right } = analyserData;

        // Left waveform (Top half)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1.5;
        let sliceWidth = w / left.length;
        let x = 0;
        for (let i = 0; i < left.length; i++) {
          const v = left[i] / 128.0; // Normalized -1 to 1 based on byte center 128
          const y = (v * (h * 0.25)) + (h * 0.15); // scaled to upper section
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();

        // Right waveform (Bottom half)
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1.5;
        sliceWidth = w / right.length;
        x = 0;
        for (let i = 0; i < right.length; i++) {
          const v = right[i] / 128.0;
          const y = (v * (h * 0.25)) + (h * 0.85); // scaled to lower section
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
      } else {
        // Simple synthetic sweeping lines when idle
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.lineWidth = 1.5;
        ctx.moveTo(0, h * 0.25);
        ctx.lineTo(w, h * 0.25);
        ctx.moveTo(0, h * 0.75);
        ctx.lineTo(w, h * 0.75);
        ctx.stroke();
      }

      // ----------------------------------------------------
      // SECTION 2: Centerpiece Stereographic Lissajous Vector
      // ----------------------------------------------------
      const centerX = w / 2;
      const centerY = h / 2;
      
      // Calculate active bounding diameter
      const radius = Math.min(w, h) * 0.32;

      // Ensure ratio is bounded and precise for drawing
      // If we use actual frequencies, ratio can look wild. Let's map it safely!
      // In physics, the ratio of frequencies dictates the trajectory. Let's simplify
      // for aesthetic mathematical representation: base ratio can be leftFreq/rightFreq,
      // but if the gap is small (like standard binaural beats), it rotates gently.
      const ratio = leftFreq / rightFreq;
      const beatFreq = Math.abs(leftFreq - rightFreq);
      
      // Phase rotation speeds up as beat frequency increases (more rapid shifting)
      phaseRef.current += isPlaying ? (beatFreq * 0.002 + 0.005) : 0.002;
      
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      
      // Set complex glow styling using canvas parameters
      ctx.shadowBlur = isPlaying ? 25 : 8;
      ctx.shadowColor = glowColor;
      ctx.strokeStyle = glowColor;

      // Draw the parametric curve using sufficient points
      const points = 360;
      for (let i = 0; i <= points; i++) {
        const theta = (i / points) * Math.PI * 2 * 3.0; // Generate 3 cycles
        
        // Parametric formulas
        // x is driven by left ear frequency, y by right ear frequency, modulated by phase shifts
        const lComp = theta * ratio;
        const rComp = theta + phaseRef.current;

        const x = centerX + radius * Math.cos(lComp);
        const y = centerY + radius * Math.sin(rComp) * 0.95;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Clear glow parameters for subsequent items
      ctx.shadowBlur = 0;

      // ----------------------------------------------------
      // SECTION 3: Overlaid Status Text & Core Metadata
      // ----------------------------------------------------
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.textAlign = 'left';

      // Left Channel Data
      ctx.fillText(`CH_A (LEFT): ${leftFreq.toFixed(1)}Hz`, 30, h - 30);
      
      // Right Channel Data
      ctx.textAlign = 'right';
      ctx.fillText(`CH_B (RIGHT): ${rightFreq.toFixed(1)}Hz`, w - 30, h - 30);

      // Center Synchronization Stats
      ctx.textAlign = 'center';
      const syncText = isPlaying ? 'INTEGRATION PHASE: ACTIVE' : 'INTEGRATION PHASE: STANDBY';
      ctx.fillStyle = isPlaying ? glowColor : 'rgba(255, 255, 255, 0.2)';
      ctx.fillText(syncText, w / 2, 30);

      const ratioText = `COUPLING RATIO: ${ratio.toFixed(4)}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillText(ratioText, w / 2, h - 30);

      t += 0.01;
      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [leftFreq, rightFreq, isPlaying, activeState]);

  return (
    <div className="relative w-full h-[320px] rounded-3xl overflow-hidden border border-slate-800 bg-[#0F1218] shadow-inner">
      <canvas ref={canvasRef} className="w-full h-full block" id="visualizer-canvas" />
      
      {/* Absolute positioning indicator panels */}
      <div className="absolute top-4 left-4 bg-[#0B0E14]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800/80 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isPlaying ? 'animate-pulse' : 'opacity-40'}`} 
              style={{ backgroundColor: activeState.glowColor }} />
        <span className="text-[11px] font-mono tracking-wider text-slate-400 uppercase">{activeState.name} Resonance</span>
      </div>

      <div className="absolute top-4 right-4 bg-[#0B0E14]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800/80 text-[11px] font-mono text-slate-400">
        BEAT: <span className="font-bold text-sky-400" style={{ color: activeState.glowColor }}>{(Math.abs(leftFreq - rightFreq)).toFixed(1)} Hz</span>
      </div>
    </div>
  );
}
