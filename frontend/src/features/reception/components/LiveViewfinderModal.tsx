import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';

interface LiveViewfinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureFrame: (eye: 'OD' | 'OS') => void;
}

export const LiveViewfinderModal: React.FC<LiveViewfinderModalProps> = ({
  isOpen,
  onClose,
  onCaptureFrame,
}) => {
  const [selectedEye, setSelectedEye] = useState<'OD' | 'OS'>('OD');
  const [fixationTarget, setFixationTarget] = useState<'Center' | 'Macula' | 'Nasal'>('Center');
  const [diopterFocus, setDiopterFocus] = useState<number>(0);
  const [isPolarFilterOn, setIsPolarFilterOn] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [alignmentScore, setAlignmentScore] = useState<number>(98.6);

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const handleCapture = () => {
    setIsCapturing(true);
    setTimeout(() => {
      setIsCapturing(false);
      onCaptureFrame(selectedEye);
    }, 600);
  };

  const handleNudgeAlignment = () => {
    setAlignmentScore((prev) => (prev >= 99 ? 96.5 : prev + 1.2));
  };

  return (
    <div {...dialog} aria-label="Live Viewfinder" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* 1. Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950 text-white">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span aria-hidden="true" className="material-symbols-outlined text-teal-400 text-lg">center_focus_strong</span>
            <div>
              <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                Topcon TRC-NW400 · Optical Viewfinder &amp; Sensor Calibration
              </h3>
              <p className="text-[10px] text-slate-500 font-mono">
                DICOM Optical Protocol: 45° Non-Mydriatic Fundus Real-Time Stream
              </p>
            </div>
          </div>
          
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* 2. Main Viewport & Instrumentation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 bg-black">
          
          {/* Main Visual Viewfinder HUD (Cols 1-3) */}
          <div className="lg:col-span-3 relative h-80 sm:h-96 flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
            {/* Background simulated fundus texture */}
            <div className="absolute inset-0 bg-radial from-amber-950/30 via-slate-950 to-black opacity-90" />

            {/* Simulated retina vascular pattern preview in background */}
            <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-teal-500/20 bg-gradient-to-tr from-amber-900/20 via-red-950/20 to-black relative flex items-center justify-center overflow-hidden shadow-[inset_0_0_60px_rgba(0,0,0,0.8)]">
              {/* Pupil Margin Outline */}
              <div className="w-56 h-56 rounded-full border-2 border-dashed border-teal-400/40 animate-spin-slow" />
              
              {/* Central Macular Alignment Reticle */}
              <div className="absolute w-20 h-20 rounded-full border border-teal-400/60 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping opacity-75" />
                <div className="w-1.5 h-1.5 rounded-full bg-teal-300" />
              </div>

              {/* Foveal Target Crosshairs */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-full h-[1px] bg-teal-400/30" />
                <div className="h-full w-[1px] bg-teal-400/30" />
                <div className="w-32 h-[1px] bg-teal-400/70" />
                <div className="h-32 w-[1px] bg-teal-400/70" />
              </div>

              {/* LED Fixation Target Star */}
              <div
                className={`absolute w-3.5 h-3.5 flex items-center justify-center transition-all duration-300 ${
                  fixationTarget === 'Center'
                    ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
                    : fixationTarget === 'Macula'
                    ? 'top-1/2 left-2/3 -translate-x-1/2 -translate-y-1/2'
                    : 'top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2'
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined text-emerald-400 text-sm animate-pulse">
                  star
                </span>
              </div>
            </div>

            {/* Top-Left Telemetry HUD */}
            <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-xs border border-slate-700/80 text-white rounded-lg p-2.5 text-[11px] font-mono space-y-1">
              <div className="flex items-center justify-between gap-3 text-emerald-400 font-bold">
                <span>PUPIL LOCK</span>
                <span>{alignmentScore}%</span>
              </div>
              <div className="text-slate-300">
                Pupil Dia: <span className="text-teal-300 font-bold">4.3 mm</span> (Optimal)
              </div>
              <div className="text-slate-300">
                ΔX: <span className="text-teal-300">+0.12 mm</span> · ΔY: <span className="text-teal-300">-0.05 mm</span>
              </div>
            </div>

            {/* Top-Right Glare & Illumination Sensor */}
            <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-xs border border-slate-700/80 text-white rounded-lg p-2.5 text-[11px] font-mono space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Illum:</span>
                <span className="text-emerald-400 font-bold">142 μW/cm²</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span>Corneal Glare:</span>
                <span className="text-teal-300">0.3% (Suppressed)</span>
              </div>
            </div>

            {/* Bottom-Center Eye Selector Pill */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-slate-950/90 border border-slate-700 rounded-lg p-1 flex items-center gap-1 shadow-lg">
              <button
                type="button"
                onClick={() => setSelectedEye('OD')}
                className={`h-7 px-3 rounded-md text-xs font-bold transition ${
                  selectedEye === 'OD'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Right (OD)
              </button>
              <button
                type="button"
                onClick={() => setSelectedEye('OS')}
                className={`h-7 px-3 rounded-md text-xs font-bold transition ${
                  selectedEye === 'OS'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Left (OS)
              </button>
            </div>
          </div>

          {/* Right Sensor Calibration Controls (Col 4) */}
          <div className="p-4 bg-slate-900 flex flex-col justify-between space-y-4 text-xs text-white">
            
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Optical Fixation LED
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(['Center', 'Macula', 'Nasal'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFixationTarget(t)}
                      className={`h-7 rounded text-[11px] font-medium border transition ${
                        fixationTarget === t
                          ? 'bg-teal-700/60 border-teal-500 text-white font-bold'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Diopter Focus Adjustment */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Diopter Compensation
                  </span>
                  <span className="text-[11px] font-mono text-teal-400">
                    {diopterFocus > 0 ? `+${diopterFocus}D` : `${diopterFocus}D`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-8"
                  max="8"
                  step="1"
                  value={diopterFocus}
                  onChange={(e) => setDiopterFocus(parseInt(e.target.value, 10))}
                  className="w-full accent-teal-500 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-500 mt-0.5">
                  <span>-8D (Myopic)</span>
                  <span>0D</span>
                  <span>+8D (Hyperopic)</span>
                </div>
              </div>

              {/* Cross-Polar Glare Filter Toggle */}
              <div className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-200 text-[11px]">Polar Anti-Glare</div>
                  <div className="text-[10px] text-slate-500">Corneal reflex damping</div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPolarFilterOn(!isPolarFilterOn)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                    isPolarFilterOn ? 'bg-teal-600' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      isPolarFilterOn ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Sensor Recalibrate Button */}
              <button
                type="button"
                onClick={handleNudgeAlignment}
                className="w-full h-8 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[15px]">tune</span>
                <span>Auto-Calibrate</span>
              </button>
            </div>

            <div className="text-[10px] text-slate-500 border-t border-slate-800 pt-2">
              Sensor: Sony IMX477 12.3MP CMOS · 4096×3072 Raw
            </div>
          </div>

        </div>

        {/* 3. Action Footer Bar */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3.5 border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg transition"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleCapture}
            disabled={isCapturing}
            className="h-8 px-5 bg-teal-600 hover:bg-teal-500 active:bg-teal-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-sm disabled:opacity-60"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">photo_camera</span>
            <span>{isCapturing ? 'Acquiring...' : `Capture ${selectedEye}`}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
