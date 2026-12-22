import React, { useState } from 'react';
import { PatientRosterItem, HistoricalEncounter } from '../types/tracking';

interface ProgressionGraphWidgetProps {
  patient: PatientRosterItem;
  onOpenEncounter?: (encounter: HistoricalEncounter) => void;
  onOpenDeltaModal?: () => void;
}

export const ProgressionGraphWidget: React.FC<ProgressionGraphWidgetProps> = ({
  patient,
  onOpenEncounter,
  onOpenDeltaModal,
}) => {
  const [timeRange, setTimeRange] = useState<'1y' | '2y' | 'all'>('all');
  const [laterality, setLaterality] = useState<'OD' | 'OS' | 'Both'>('OD');
  const [activeNodeIndex, setActiveNodeIndex] = useState<number | null>(
    patient.progressionPoints.length - 1
  );

  const points = patient.progressionPoints;
  if (!points.length) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-sm font-semibold text-slate-900">Longitudinal measurements</h2>
        <p className="mt-2 text-sm text-slate-600">No approved numeric retinal measurements are available to plot. Encounter dates and report summaries are shown in the history tab.</p>
      </section>
    );
  }
  // Space measurements proportionally by their actual dates so histories with
  // irregular visit intervals remain visually accurate.
  const timestamps = points.map(point => Date.parse(point.date));
  const validTimestamps = timestamps.filter(Number.isFinite);
  const firstTimestamp = Math.min(...validTimestamps);
  const timestampRange = Math.max(...validTimestamps) - firstTimestamp;
  const getProportionalX = (idx: number) => {
    if (points.length <= 1) return 400;
    const startX = 100;
    const endX = 740;
    if (timestampRange > 0 && Number.isFinite(timestamps[idx])) {
      return startX + ((timestamps[idx] - firstTimestamp) / timestampRange) * (endX - startX);
    }
    return startX + (idx / (points.length - 1)) * (endX - startX);
  };

  const getPointY = (grade: number) => {
    // 0 = y:225, 1 = y:175, 2 = y:125, 3 = y:75, 4 = y:25
    return 225 - grade * 50;
  };

  const scaledPoints = points.map((pt, idx) => ({
    ...pt,
    scaledX: getProportionalX(idx),
    scaledY: getPointY(pt.grade),
  }));

  // Build separate paths:
  // Prior segments in solid teal (#0F766E)
  // Final rapid segment (if urgent / rapid) in solid red (#DC2626)
  const priorPoints = scaledPoints.slice(0, scaledPoints.length - 1);
  const lastSegmentStart = scaledPoints[scaledPoints.length - 2] || scaledPoints[0];
  const lastPoint = scaledPoints[scaledPoints.length - 1];

  const priorPathD = priorPoints.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.scaledX} ${pt.scaledY}` : `${acc} L ${pt.scaledX} ${pt.scaledY}`;
  }, '');

  const finalSegmentD = `M ${lastSegmentStart.scaledX} ${lastSegmentStart.scaledY} L ${lastPoint.scaledX} ${lastPoint.scaledY}`;

  const currentGrade = lastPoint.grade;

  // Biomarkers & status calculation for KPI cards
  const hba1cValue = parseFloat(patient.lastHbA1c) || 0;
  const isHba1cHigh = hba1cValue >= 8.0 || (Boolean(patient.glycemicDelta) && patient.glycemicDelta.includes('+1'));
  const isHba1cElevated = (hba1cValue >= 7.0 && hba1cValue < 8.0) || (Boolean(patient.glycemicDelta) && patient.glycemicDelta.includes('+0'));

  const isAcuityLoss =
    patient.visualAcuityTrend.includes('→') &&
    patient.visualAcuityTrend.split('→')[0]?.trim() !== patient.visualAcuityTrend.split('→')[1]?.trim();

  return (
    <div className="space-y-4">
      {/* ── 1. KPI SUMMARY CARDS (Placed above chart for instant scanning) ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3.5">
        {/* Card 1: Progression Velocity */}
        <div
          className={`metric-card flex flex-col justify-between transition-all ${
            patient.isRapidFlagged
              ? 'border-l-red-600'
              : 'border-l-emerald-600'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">
                Progression Velocity
              </span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700">speed</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2 mt-1.5">
              <span className="text-xl font-semibold text-slate-900 tabular-nums">
                {patient.progressionVelocity}
              </span>
              <span
                className={`text-xs font-semibold flex items-center ${
                  patient.isRapidFlagged ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
                  {patient.isRapidFlagged ? 'trending_up' : 'remove'}
                </span>
                <span>{patient.isRapidFlagged ? 'Rapid shift' : 'Normal pace'}</span>
              </span>
            </div>
          </div>

          <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] truncate">
              {patient.isRapidFlagged
                ? 'Escalated +2 grades in 13 months'
                : 'Consistent with baseline velocity'}
            </span>
            {/* Tiny Stepped Sparkline */}
            <svg
              className={`w-10 h-4 stroke-current shrink-0 ${
                patient.isRapidFlagged ? 'text-rose-500' : 'text-teal-600'
              }`}
              fill="none"
              viewBox="0 0 32 12"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="2,10 12,10 20,4 30,2" />
            </svg>
          </div>
        </div>

        {/* Card 2: Glycemic Marker (HbA1c) */}
        <div
          className={`metric-card flex flex-col justify-between transition-all ${
            isHba1cHigh
              ? 'border-l-red-600'
              : isHba1cElevated
              ? 'border-l-amber-500'
              : 'border-l-emerald-600'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">
                Glycemic Control (HbA1c)
              </span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700">vital_signs</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2 mt-1.5">
              <span className="text-xl font-semibold text-slate-900 tabular-nums">
                {patient.lastHbA1c.split(' ')[0]}
              </span>
              <span
                className={`text-xs font-semibold flex items-center ${
                  isHba1cHigh
                    ? 'text-rose-600'
                    : isHba1cElevated
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
                  {patient.glycemicDelta.startsWith('-')
                    ? 'arrow_downward'
                    : patient.glycemicDelta.startsWith('+')
                    ? 'arrow_upward'
                    : 'remove'}
                </span>
                <span>{patient.glycemicDelta}</span>
              </span>
            </div>
          </div>

          <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] truncate">
              Target &lt; 7.0% · Correlates with vasculopathy
            </span>
            {/* Sparkline */}
            <svg
              className={`w-10 h-4 stroke-current shrink-0 ${
                isHba1cHigh
                  ? 'text-rose-500'
                  : isHba1cElevated
                  ? 'text-amber-500'
                  : 'text-emerald-600'
              }`}
              fill="none"
              viewBox="0 0 32 12"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <polyline points="2,8 10,7 18,9 30,2" />
            </svg>
          </div>
        </div>

        {/* Card 3: Visual Acuity Trend */}
        <div
          className={`metric-card flex flex-col justify-between transition-all ${
            isAcuityLoss
              ? 'border-l-amber-500'
              : 'border-l-emerald-600'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">
                Visual Acuity Trend (OD)
              </span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700">visibility</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2 mt-1.5">
              <span className="text-xl font-semibold text-slate-900 tabular-nums">
                {patient.visualAcuityTrend.split('→')[1]?.trim() || patient.visualAcuityTrend}
              </span>
              <span
                className={`text-xs font-semibold flex items-center ${
                  isAcuityLoss ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
                  {isAcuityLoss ? 'arrow_downward' : 'check'}
                </span>
                <span>{isAcuityLoss ? '-2 Snellen lines' : 'Stable acuity'}</span>
              </span>
            </div>
          </div>

          <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] truncate">
              Prior baseline {patient.visualAcuityTrend.split('→')[0]?.trim()} · Macula suspect
            </span>
            {/* Sparkline */}
            <svg
              className={`w-10 h-4 stroke-current shrink-0 ${
                isAcuityLoss ? 'text-amber-600' : 'text-emerald-600'
              }`}
              fill="none"
              viewBox="0 0 32 12"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <polyline points="2,2 12,3 22,7 30,10" />
            </svg>
          </div>
        </div>
      </div>

      {/* ── 2. PROGRESSION VISUALIZATION CONTAINER ── */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4">
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-none">
                {patient.condition.includes('Glaucoma')
                  ? 'Glaucoma Cup to Disc Longitudinal Progression'
                  : 'Diabetic Retinopathy Longitudinal Progression'}
              </h2>

              {patient.isRapidFlagged && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/90 text-[11px] font-semibold tracking-wide shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                  <span>Rapid progression · +2 grades</span>
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 mt-1 truncate">
              Right eye · {points.length} sequential encounters · 2022 to 2026
            </p>
          </div>

          {/* Controls: Time-range, Eye laterality, Delta map toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* OD / OS / Both Toggle */}
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 text-xs">
              {(['OD', 'OS', 'Both'] as const).map((eye) => (
                <button
                  key={eye}
                  type="button"
                  disabled title="Additional eye datasets are not available yet" onClick={() => setLaterality(eye)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    laterality === eye
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {eye}
                </button>
              ))}
            </div>

            {/* Time-Range Switch (1y / 2y / All) */}
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 text-xs">
              {(['1y', '2y', 'all'] as const).map((range) => (
                <button
                  key={range}
                  type="button"
                  disabled title="Time range datasets are not available yet" onClick={() => setTimeRange(range)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium uppercase transition-colors ${
                    timeRange === range
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Delta Map Quick Toggle */}
            {onOpenDeltaModal && (
              <button
                type="button"
                onClick={onOpenDeltaModal}
                className="h-7 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs flex items-center gap-1"
                title="View image registration delta heatmap"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-teal-700">compare</span>
                <span>Delta Map</span>
              </button>
            )}
          </div>
        </div>

        {/* ── SVG Progression Chart Area (Scaled Proportional to Real Time) ── */}
        <div className="overflow-x-auto custom-scroll" role="region" aria-label="Patient progression chart; scroll horizontally on smaller screens" tabIndex={0}>
        <div className="relative pt-2 min-w-[720px]">
          <div className="w-full h-64 relative">
            <svg
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="-30 0 830 240"
              role="img"
              aria-label={`Disease progression for ${patient.name}, ${points.length} encounters`}
            >
              {/* Background Light Severity Bands at low opacity */}
              <rect x="80" y="25" width="680" height="50" fill="#FEE2E2" fillOpacity="0.30" />
              <rect x="80" y="75" width="680" height="50" fill="#FEF3C7" fillOpacity="0.25" />
              <rect x="80" y="125" width="680" height="50" fill="#CCFBF1" fillOpacity="0.15" />
              <rect x="80" y="175" width="680" height="50" fill="#F8FAFC" fillOpacity="0.5" />

              {/* Grid Lines */}
              <line stroke="#E2E8F0" strokeDasharray="3,3" strokeWidth="1" x1="80" x2="760" y1="25" y2="25" />
              <line stroke="#E2E8F0" strokeDasharray="3,3" strokeWidth="1" x1="80" x2="760" y1="75" y2="75" />
              <line stroke="#E2E8F0" strokeDasharray="3,3" strokeWidth="1" x1="80" x2="760" y1="125" y2="125" />
              <line stroke="#E2E8F0" strokeDasharray="3,3" strokeWidth="1" x1="80" x2="760" y1="175" y2="175" />
              <line stroke="#CBD5E1" strokeWidth="1" x1="80" x2="760" y1="225" y2="225" />

              {/* Y-Axis Labels in Neutral Grey, Highlighting Current Grade */}
              <text
                className={`text-[10px] ${currentGrade === 4 ? 'fill-rose-700 font-bold' : 'fill-slate-400 font-medium'}`}
                textAnchor="end"
                x="70"
                y="29"
              >
                Grade 4 (PDR)
              </text>
              <text
                className={`text-[10px] ${currentGrade === 3 ? 'fill-rose-700 font-bold' : 'fill-slate-400 font-medium'}`}
                textAnchor="end"
                x="70"
                y="79"
              >
                Grade 3 (Severe)
              </text>
              <text
                className={`text-[10px] ${currentGrade === 2 ? 'fill-teal-700 font-bold' : 'fill-slate-400 font-medium'}`}
                textAnchor="end"
                x="70"
                y="129"
              >
                Grade 2 (Moderate)
              </text>
              <text
                className={`text-[10px] ${currentGrade === 1 ? 'fill-teal-700 font-bold' : 'fill-slate-400 font-medium'}`}
                textAnchor="end"
                x="70"
                y="179"
              >
                Grade 1 (Mild)
              </text>
              <text
                className={`text-[10px] ${currentGrade === 0 ? 'fill-teal-700 font-bold' : 'fill-slate-400 font-medium'}`}
                textAnchor="end"
                x="70"
                y="229"
              >
                Grade 0 (None)
              </text>

              {/* Trajectory Segment 1: Solid Teal line (#0F766E) for prior baseline visits */}
              {priorPoints.length > 0 && (
                <path
                  d={priorPathD}
                  fill="none"
                  stroke="#0F766E"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                />
              )}

              {/* Trajectory Segment 2: Final Segment (Solid Red if rapid progression, else Solid Teal) */}
              <path
                d={finalSegmentD}
                fill="none"
                stroke={patient.isRapidFlagged ? '#DC2626' : '#0F766E'}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3.5"
                strokeDasharray={patient.isRapidFlagged ? 'none' : 'none'}
              />

              {/* Interactive Data Points */}
              {scaledPoints.map((pt, idx) => {
                const isSelected = activeNodeIndex === idx;

                if (pt.isUrgent) {
                  return (
                    <g
                      key={idx}
                      className="cursor-pointer"
                      onClick={() => {
                        setActiveNodeIndex(idx);
                        if (onOpenEncounter && patient.encounters[idx]) {
                          onOpenEncounter(patient.encounters[idx]);
                        }
                      }}
                    >
                      <circle
                        cx={pt.scaledX}
                        cy={pt.scaledY}
                        fill="#FEE2E2"
                        r={isSelected ? 10 : 8}
                        stroke="#DC2626"
                        strokeWidth="2"
                      />
                      <circle
                        cx={pt.scaledX}
                        cy={pt.scaledY}
                        fill="#DC2626"
                        r={isSelected ? 5.5 : 4.5}
                      />
                    </g>
                  );
                }

                return (
                  <circle
                    key={idx}
                    cx={pt.scaledX}
                    cy={pt.scaledY}
                    fill={isSelected ? '#0F766E' : '#FFFFFF'}
                    r={isSelected ? 6 : 5}
                    stroke="#0F766E"
                    strokeWidth="2.5"
                    className="cursor-pointer transition-all hover:scale-125"
                    onClick={() => {
                      setActiveNodeIndex(idx);
                      if (onOpenEncounter && patient.encounters[idx]) {
                        onOpenEncounter(patient.encounters[idx]);
                      }
                    }}
                  />
                );
              })}
            </svg>

            {/* Pinned Latest Point Callout Inside Chart Area (Does NOT overlap alert or line) */}
            <div
              className="absolute bg-white/95 backdrop-blur-xs border border-rose-200 rounded-lg px-2.5 py-1.5 shadow-md pointer-events-none text-xs z-10 transition-all duration-200"
              style={{
                right: '48px',
                top: '18px',
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                <span className="font-bold text-rose-700 text-xs">
                  {lastPoint.statusLabel}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  ({lastPoint.yearDate})
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {lastPoint.notes?.slice(0, 58)}...
              </p>
            </div>
          </div>

          {/* Real-time Proportional X-Axis Timeline Node Labels */}
          <div className="relative w-full h-10 mt-3 pt-2 border-t border-slate-100 text-xs pl-2 sm:pl-4">
            {scaledPoints.map((pt, idx) => {
              const leftPercent = `${(pt.scaledX / 800) * 100}%`;
              const isSelected = activeNodeIndex === idx;

              return (
                <div
                  key={idx}
                  className={`absolute -translate-x-1/2 text-center whitespace-nowrap cursor-pointer transition-all ${
                    isSelected ? 'scale-105' : 'opacity-85 hover:opacity-100'
                  }`}
                  style={{ left: leftPercent }}
                  onClick={() => setActiveNodeIndex(idx)}
                >
                  <p
                    className={`font-semibold tabular-nums ${
                      pt.isUrgent ? 'text-rose-700 font-bold' : 'text-slate-800'
                    }`}
                  >
                    {pt.yearDate}
                  </p>
                  <p
                    className={`text-[10px] sm:text-[11px] ${
                      pt.isUrgent ? 'text-rose-600 font-medium' : 'text-slate-500'
                    }`}
                  >
                    {pt.statusLabel.split(' · ')[0]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        </div>
        {/* ── 3. FUNDUS THUMBNAIL STRIP UNDERNEATH (Aligned to each visit) ── */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
              Encounter Fundus Snapshots
            </span>
            <span className="text-[11px] text-teal-700 font-medium">
              Click thumbnail to compare or inspect
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {scaledPoints.map((pt, idx) => {
              const encounter = patient.encounters[idx] || patient.encounters[0];
              const isLatest = idx === scaledPoints.length - 1;
              const thumbUrl = isLatest
                ? '/images/clean_retina_fundus.jpg'
                : '/images/ehr-os-fundus.jpg';

              return (
                <div
                  key={idx}
                  onClick={() => onOpenEncounter && onOpenEncounter(encounter)}
                  className={`border rounded-xl p-2 cursor-pointer transition-all group ${
                    isLatest
                      ? 'border-rose-200 bg-rose-50/40 hover:bg-rose-50'
                      : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5 font-medium">
                    <span className="text-slate-800 font-semibold">{pt.yearDate}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                        pt.isUrgent
                          ? 'bg-rose-100 text-rose-800 font-bold'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {pt.gradeLabel.split(' ')[0]}
                    </span>
                  </div>

                  {/* Fundus Preview Thumbnail */}
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center relative">
                    <img
                      src={thumbUrl}
                      alt={`Fundus scan ${pt.yearDate}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                    <span aria-hidden="true" className="material-symbols-outlined text-white text-[16px] absolute bottom-1.5 right-1.5 drop-shadow">
                      open_in_new
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 mt-1.5 truncate">
                    {encounter.examTitle}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
