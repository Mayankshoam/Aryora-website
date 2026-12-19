"use client";

interface DualRangeSliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  valueMin: number;
  valueMax: number;
  formatValue: (val: number) => string;
  onChange: (nextMin: number, nextMax: number) => void;
  onCommit?: (nextMin: number, nextMax: number) => void;
}

export default function DualRangeSlider({
  label,
  min,
  max,
  step,
  valueMin,
  valueMax,
  formatValue,
  onChange,
  onCommit,
}: DualRangeSliderProps) {
  const safeMin = Math.max(min, Math.min(valueMin, max));
  const safeMax = Math.min(max, Math.max(valueMax, safeMin));

  const span = max - min || 1;
  const leftPercent = ((safeMin - min) / span) * 100;
  const rightPercent = 100 - ((safeMax - min) / span) * 100;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#111111]">{formatValue(safeMin)}</span>
        <span className="text-[#8E5B42] font-semibold">to</span>
        <span className="font-medium text-[#111111]">{formatValue(safeMax)}</span>
      </div>

      <div className="relative h-6 flex items-center select-none">
        {/* Track background */}
        <div className="w-full h-1.5 bg-[#EAE5DE] rounded-full relative overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-[#0E382B] rounded-full"
            style={{ left: `${leftPercent}%`, right: `${rightPercent}%` }}
          />
        </div>

        {/* Min thumb */}
        <input
          type="range"
          aria-label={`Minimum ${label}`}
          min={min}
          max={max}
          step={step}
          value={safeMin}
          onChange={(e) => {
            const nextMin = Math.min(Number(e.target.value), safeMax);
            onChange(nextMin, safeMax);
          }}
          onMouseUp={() => onCommit?.(safeMin, safeMax)}
          onTouchEnd={() => onCommit?.(safeMin, safeMax)}
          onKeyUp={() => onCommit?.(safeMin, safeMax)}
          className="ayor-range-thumb absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none z-20"
        />

        {/* Max thumb */}
        <input
          type="range"
          aria-label={`Maximum ${label}`}
          min={min}
          max={max}
          step={step}
          value={safeMax}
          onChange={(e) => {
            const nextMax = Math.max(Number(e.target.value), safeMin);
            onChange(safeMin, nextMax);
          }}
          onMouseUp={() => onCommit?.(safeMin, safeMax)}
          onTouchEnd={() => onCommit?.(safeMin, safeMax)}
          onKeyUp={() => onCommit?.(safeMin, safeMax)}
          className="ayor-range-thumb absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none z-20"
        />
      </div>
    </div>
  );
}
