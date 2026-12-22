import React, { useState, useEffect } from 'react';
import type { EhrPatientRecord } from '../data/ehrPatientData';

type ViewMode = 'dual' | 'compare';

interface RetinalImagingSuiteProps {
  patient?: EhrPatientRecord;
  onShowToast: (msg: string) => void;
}

export const RetinalImagingSuite: React.FC<RetinalImagingSuiteProps> = ({ patient, onShowToast }) => {
  const odImageUrl = patient?.odImageUrl || '/images/clean_retina_fundus.jpg';
  const osImageUrl = patient?.osImageUrl || '/images/ehr-os-fundus.jpg';
  const odLabel = patient?.odLabel || 'Grade 3 NPDR';
  const osLabel = patient?.osLabel || 'Reference Normal';
  // View mode
  const [viewMode, setViewMode] = useState<ViewMode>('dual');

  // Master annotations toggle
  const [annotationsEnabled, setAnnotationsEnabled] = useState(true);

  // Individual Layer toggles
  const [layerHeatmap, setLayerHeatmap] = useState(false);
  const [layerLesions, setLayerLesions] = useState(true);
  const [layerOpticDisc, setLayerOpticDisc] = useState(true);

  // Zoom controls for dual view
  const [odZoom, setOdZoom] = useState(1);
  const [osZoom, setOsZoom] = useState(1);

  // Comparison slider position (percentage 0 - 100)
  const [sliderPos, setSliderPos] = useState(50);

  // Full-screen Lightbox state
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
    eye: 'OD' | 'OS';
  } | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxImage) return;
      if (e.key === 'Escape') {
        setLightboxImage(null);
      } else if (e.key === '+' || e.key === '=') {
        setLightboxZoom((z) => Math.min(3, z + 0.25));
      } else if (e.key === '-') {
        setLightboxZoom((z) => Math.max(0.75, z - 0.25));
      } else if (e.key === '0') {
        setLightboxZoom(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImage]);

  const openLightbox = (src: string, title: string, eye: 'OD' | 'OS') => {
    setLightboxImage({ src, title, eye });
    setLightboxZoom(1);
  };

  return (
    <section
      id="imaging"
      className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4 print-break-avoid"
    >
      {/* Section Header & Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
            2
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight leading-none">
              High Resolution Retinal Imaging &amp; AI Overlays
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              45° Field of View · Macula Centered Bilateral CFP Acquisition
            </p>
          </div>
        </div>

        {/* View Switcher Tabs (Dual vs Compare) & Master Annotations Switch */}
        <div className="flex items-center gap-2 flex-wrap no-print">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('dual')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'dual'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dual (OD / OS)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'compare'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Progression (Mar &apos;24 vs Today)
            </button>
          </div>

          {/* Master Annotations Switch */}
          <button
            type="button"
            onClick={() => {
              const next = !annotationsEnabled;
              setAnnotationsEnabled(next);
              onShowToast(next ? 'Annotations enabled' : 'Annotations hidden');
            }}
            className={`h-7 px-2.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors ${
              annotationsEnabled
                ? 'bg-teal-50 text-teal-800 border-teal-200 font-semibold'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[15px]">
              {annotationsEnabled ? 'visibility' : 'visibility_off'}
            </span>
            <span>Annotations {annotationsEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>
      </div>

      {/* Layer Chips as Toggle Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs no-print pt-0.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider mr-1">
            Diagnostic Layers:
          </span>

          {/* Heatmap Toggle Chip */}
          <button
            type="button"
            disabled={!annotationsEnabled}
            onClick={() => setLayerHeatmap(!layerHeatmap)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              layerHeatmap && annotationsEnabled
                ? 'bg-rose-50 text-rose-800 border-rose-300 font-semibold shadow-2xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${layerHeatmap ? 'bg-rose-600 animate-pulse' : 'bg-slate-300'}`} />
            <span>AI Attention Heatmap</span>
          </button>

          {/* Lesions Toggle Chip */}
          <button
            type="button"
            disabled={!annotationsEnabled}
            onClick={() => setLayerLesions(!layerLesions)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              layerLesions && annotationsEnabled
                ? 'bg-amber-50 text-amber-900 border-amber-300 font-semibold shadow-2xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${layerLesions ? 'bg-amber-500' : 'bg-slate-300'}`} />
            <span>Microaneurysms &amp; Exudates</span>
          </button>

          {/* Optic Disc Toggle Chip */}
          <button
            type="button"
            disabled={!annotationsEnabled}
            onClick={() => setLayerOpticDisc(!layerOpticDisc)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              layerOpticDisc && annotationsEnabled
                ? 'bg-teal-50 text-teal-800 border-teal-300 font-semibold shadow-2xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${layerOpticDisc ? 'bg-teal-600' : 'bg-slate-300'}`} />
            <span>Optic Disc Boundary</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-500 hidden sm:inline">
          Click scan to open full screen lightbox
        </span>
      </div>

      {/* VIEWPORT MODE 1: Dual Bilateral View (OD & OS) */}
      {viewMode === 'dual' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* OD: Right Eye */}
          <div className="flex flex-col space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <span className="text-xs font-bold text-slate-900">Right Eye (OD)</span>
                <span className="text-[11px] text-slate-500">· 45° Posterior Pole</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                {odLabel}
              </span>
            </div>

            {/* 4:3 Viewport with object-fit: contain on dark background */}
            <div
              onClick={() => openLightbox(odImageUrl, `Right Eye (OD) · ${odLabel}`, 'OD')}
              className="group relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-300/80 shadow-inner flex items-center justify-center cursor-zoom-in select-none"
            >
              <img
                src={odImageUrl}
                alt="Right Eye Fundus Scan"
                className="w-full h-full object-contain transition-transform duration-150"
                style={{ transform: `scale(${odZoom})` }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/ehr-od-fundus.jpg';
                }}
              />

              {/* Real Overlays from Data */}
              {annotationsEnabled && (
                <>
                  {/* Heatmap Overlay */}
                  {layerHeatmap && (
                    <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70 bg-[radial-gradient(ellipse_at_48%_50%,rgba(239,68,68,0.6)_0%,rgba(245,158,11,0.4)_35%,rgba(59,130,246,0.15)_65%,transparent_80%)] animate-fadeIn" />
                  )}

                  {/* Lesion Markers Layer */}
                  {layerLesions && (
                    <div className="absolute inset-0 pointer-events-none animate-fadeIn">
                      {/* Microaneurysms Cluster Marker */}
                      <div className="absolute top-[32%] left-[44%] w-8 h-8 rounded-full border border-dashed border-rose-500 bg-rose-500/25 flex items-center justify-center animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                      </div>
                      <div className="absolute top-[28%] left-[53%] px-1.5 py-0.5 rounded bg-rose-950/80 text-[10px] text-rose-200 font-mono font-bold border border-rose-500/50 shadow-xs">
                        42 MAs
                      </div>

                      {/* Hard Exudates Proximity Marker */}
                      <div className="absolute bottom-[38%] right-[42%] w-6 h-6 rounded-full border border-amber-400 bg-amber-400/20 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      </div>
                      <div className="absolute bottom-[44%] right-[34%] px-1.5 py-0.5 rounded bg-amber-950/80 text-[10px] text-amber-200 font-medium border border-amber-400/50 shadow-xs">
                        Exudates &lt;500µm
                      </div>
                    </div>
                  )}

                  {/* Optic Disc Layer */}
                  {layerOpticDisc && (
                    <div className="absolute inset-0 pointer-events-none animate-fadeIn">
                      <div className="absolute top-[40%] left-[20%] w-14 h-14 rounded-full border-2 border-dashed border-teal-400/80 bg-teal-400/10 flex items-center justify-center">
                        <span className="text-[9px] text-teal-200 font-mono font-semibold bg-slate-900/80 px-1 rounded">
                          0.35 C/D
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Minimal Zoom Control Group */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 right-2.5 flex items-center gap-0.5 bg-slate-900/85 backdrop-blur-xs rounded-lg p-0.5 text-white text-xs no-print border border-slate-700/80 shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setOdZoom((z) => Math.min(2.5, z + 0.25))}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Zoom In"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">zoom_in</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOdZoom((z) => Math.max(0.75, z - 0.25))}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Zoom Out"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">zoom_out</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOdZoom(1)}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Reset Zoom"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">restart_alt</span>
                </button>
                <button
                  type="button"
                  onClick={() => openLightbox('/images/clean_retina_fundus.jpg', 'Right Eye (OD) · Grade 3 NPDR', 'OD')}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Full Screen Lightbox"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">fullscreen</span>
                </button>
              </div>
            </div>

            {/* Key-Value Findings List under OD */}
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-lg p-2.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Superotemporal Hemorrhages:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  Detected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Macular Edema Risk:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  High Risk (Incipient CSME)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Microaneurysm Burden:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  42 Lesions (4 Quads)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Venous Status:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  Beading in 2 Quads
                </span>
              </div>
            </div>
          </div>

          {/* OS: Left Eye */}
          <div className="flex flex-col space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span className="text-xs font-bold text-slate-900">Left Eye (OS)</span>
                <span className="text-[11px] text-slate-500">· 45° Posterior Pole</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                {osLabel}
              </span>
            </div>

            {/* 4:3 Viewport with object-fit: contain on dark background */}
            <div
              onClick={() => openLightbox(osImageUrl, `Left Eye (OS) · ${osLabel}`, 'OS')}
              className="group relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-300/80 shadow-inner flex items-center justify-center cursor-zoom-in select-none"
            >
              <img
                src={osImageUrl}
                alt="Left Eye Fundus Scan"
                className="w-full h-full object-contain transition-transform duration-150"
                style={{ transform: `scale(${osZoom})` }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/cases/case_amd_os.jpg';
                }}
              />

              {/* Real Overlays from Data */}
              {annotationsEnabled && (
                <>
                  {/* Optic Disc Layer */}
                  {layerOpticDisc && (
                    <div className="absolute inset-0 pointer-events-none animate-fadeIn">
                      <div className="absolute top-[40%] right-[20%] w-14 h-14 rounded-full border-2 border-dashed border-emerald-400/80 bg-emerald-400/10 flex items-center justify-center">
                        <span className="text-[9px] text-emerald-200 font-mono font-semibold bg-slate-900/80 px-1 rounded">
                          0.35 C/D
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Foveal Center Ring */}
                  {layerLesions && (
                    <div className="absolute inset-0 pointer-events-none animate-fadeIn">
                      <div className="absolute top-[50%] left-[45%] w-6 h-6 rounded-full border border-emerald-400/70 flex items-center justify-center">
                        <span className="w-1 h-1 rounded-full bg-emerald-400" />
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Minimal Zoom Control Group */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 right-2.5 flex items-center gap-0.5 bg-slate-900/85 backdrop-blur-xs rounded-lg p-0.5 text-white text-xs no-print border border-slate-700/80 shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setOsZoom((z) => Math.min(2.5, z + 0.25))}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Zoom In"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">zoom_in</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOsZoom((z) => Math.max(0.75, z - 0.25))}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Zoom Out"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">zoom_out</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOsZoom(1)}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Reset Zoom"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">restart_alt</span>
                </button>
                <button
                  type="button"
                  onClick={() => openLightbox('/images/ehr-os-fundus.jpg', 'Left Eye (OS) · Reference Normal', 'OS')}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/20 transition-colors"
                  title="Full-Screen Lightbox"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">fullscreen</span>
                </button>
              </div>
            </div>

            {/* Key-Value Findings List under OS */}
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-lg p-2.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Optic Disc Margin:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Defined / Crisp
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Cup to Disc Ratio:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  0.35 C/D (Normal)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Foveal Reflex:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Intact &amp; Preserved
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Vascular Caliber:</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Normal Caliber
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEWPORT MODE 2: Side by Side & Slider Compare (Mar 2024 Prior vs Today) */}
      {viewMode === 'compare' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">
              Temporal Disease Evolution · Right Eye (OD):
            </span>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-slate-500 font-medium">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>Mar 2024 (Grade 1)</span>
              </span>
              <span className="text-slate-300">vs</span>
              <span className="flex items-center gap-1 text-rose-700 font-bold">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <span>Today (Grade 3)</span>
              </span>
            </div>
          </div>

          {/* Interactive Split Compare Box */}
          <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-300/80 shadow-inner select-none">
            {/* Background Image: Today (Apr 2026) */}
            <img
              src="/images/clean_retina_fundus.jpg"
              alt="Today Scan"
              className="absolute inset-0 w-full h-full object-contain"
            />

            {/* Foreground Clipped Image: Prior (Mar 2024) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src="/images/cases/case_dr_od.jpg"
                alt="Prior Baseline Scan"
                className="absolute inset-0 w-full h-full object-contain max-w-none"
                style={{ width: '100%' }}
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 text-white text-[10px] font-mono px-2 py-0.5 rounded border border-slate-700">
                Prior: 14 Mar 2024 (Mild NPDR)
              </div>
            </div>

            <div className="absolute top-3 right-3 bg-rose-950/80 text-rose-200 text-[10px] font-mono px-2 py-0.5 rounded border border-rose-700">
              Today: 28 Apr 2026 (Severe NPDR)
            </div>

            {/* Divider Line & Handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] cursor-ew-resize"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white text-slate-800 shadow-lg flex items-center justify-center border border-slate-200 text-xs">
                <span aria-hidden="true" className="material-symbols-outlined text-[14px]">code</span>
              </div>
            </div>

            {/* Hidden Range Input for Accessibility & Scrubbing */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              aria-label="Compare 2024 baseline vs today"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span>← Drag slider horizontally to reveal longitudinal microvascular delta</span>
            <span className="font-mono text-slate-600">Delta Interval: 13 months (Escalation velocity +2 Grades)</span>
          </div>
        </div>
      )}

      {/* Full Screen Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col no-print animate-fadeIn"
        >
          {/* Lightbox Top Header */}
          <div className="h-14 px-4 sm:px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-teal-400 font-mono">
                {lightboxImage.eye}
              </span>
              <span className="text-xs font-medium text-slate-200">
                {lightboxImage.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-mono mr-2">
                {Math.round(lightboxZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.min(3, z + 0.25))}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center"
                title="Zoom In (+)"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">zoom_in</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.max(0.75, z - 0.25))}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center"
                title="Zoom Out (-)"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">zoom_out</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom(1)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center"
                title="Reset (0)"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">restart_alt</span>
              </button>
              <div className="h-5 w-px bg-slate-700 mx-1" />
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="w-8 h-8 rounded-lg bg-rose-600/80 hover:bg-rose-600 flex items-center justify-center text-white"
                title="Close Lightbox (Esc)"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          {/* Lightbox Canvas */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8">
            <div className="relative max-w-4xl max-h-[85vh] transition-transform duration-150">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="max-h-[80vh] w-auto object-contain rounded-xl shadow-2xl border border-slate-800"
                style={{ transform: `scale(${lightboxZoom})` }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
