import React, { useMemo, useState } from 'react';
import { formatDriverLabel } from '../constants/churn';
import type { CustomerFeatures } from '../types/churn';

interface ShapDivergingChartProps {
  shapContributions: Record<string, number>;
  scoredFeatures: CustomerFeatures;
}

type SortMode = 'magnitude' | 'raising' | 'lowering';

interface DriverEntry {
  feature: string;
  label: string;
  value: number;
}

export const ShapDivergingChart: React.FC<ShapDivergingChartProps> = ({
  shapContributions,
  scoredFeatures,
}) => {
  const [showAll, setShowAll] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('magnitude');
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);

  const sortedDrivers = useMemo<DriverEntry[]>(() => {
    const entries = Object.entries(shapContributions).map(([feature, value]) => ({
      feature,
      label: formatDriverLabel(feature, scoredFeatures),
      value,
    }));

    return entries.sort((a, b) => {
      if (sortMode === 'raising') return b.value - a.value;
      if (sortMode === 'lowering') return a.value - b.value;
      return Math.abs(b.value) - Math.abs(a.value);
    });
  }, [shapContributions, scoredFeatures, sortMode]);

  const visibleDrivers = showAll ? sortedDrivers : sortedDrivers.slice(0, 8);

  const maxAbsValue = useMemo(() => {
    const max = visibleDrivers.reduce(
      (acc, item) => Math.max(acc, Math.abs(item.value)),
      0,
    );
    return Math.max(max, 0.15);
  }, [visibleDrivers]);

  const netShap = useMemo(
    () =>
      Object.values(shapContributions).reduce((sum, val) => sum + val, 0),
    [shapContributions],
  );

  const activeDriver = useMemo(
    () => visibleDrivers.find((d) => d.feature === hoveredFeature) ?? null,
    [visibleDrivers, hoveredFeature],
  );

  return (
    <section
      id="shap-drivers"
      aria-labelledby="shap-chart-heading"
      className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6 flex flex-col justify-between space-y-4"
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id="shap-chart-heading"
            className="text-sm font-semibold text-slate-900"
          >
            SHAP Feature-Driver Attribution
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Log-odds contribution vs. training baseline · Net shift{' '}
            <span
              className={`font-mono font-semibold tabular-nums ${
                netShap >= 0 ? 'text-red-700' : 'text-blue-700'
              }`}
            >
              {netShap >= 0 ? '+' : ''}
              {netShap.toFixed(3)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Sort order"
            className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/80"
          >
            {(
              [
                ['magnitude', 'Impact'],
                ['raising', 'Risk +'],
                ['lowering', 'Safe −'],
              ] as const
            ).map(([mode, text]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSortMode(mode)}
                aria-pressed={sortMode === mode}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  sortMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {text}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Feature display count"
            className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/80"
          >
            <button
              type="button"
              onClick={() => setShowAll(false)}
              aria-pressed={!showAll}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !showAll
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Top 8
            </button>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              aria-pressed={showAll}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                showAll
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All {sortedDrivers.length}
            </button>
          </div>
        </div>
      </div>

      {/* Legend + Active Hover Inspection */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-3 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
            <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block" aria-hidden="true" />
            Raises risk
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" aria-hidden="true" />
            Lowers risk
          </span>
        </div>

        <div className="font-mono text-[11px] text-slate-600 tabular-nums">
          {activeDriver ? (
            <span>
              {activeDriver.label}:{' '}
              <strong
                className={
                  activeDriver.value >= 0 ? 'text-red-700' : 'text-blue-700'
                }
              >
                {activeDriver.value >= 0 ? '+' : ''}
                {activeDriver.value.toFixed(4)}
              </strong>
            </span>
          ) : (
            <span className="text-slate-400">Hover bar to inspect exact value</span>
          )}
        </div>
      </div>

      {/* Diverging Plot */}
      <div className="space-y-1.5">
        {visibleDrivers.map((driver) => {
          const isPositive = driver.value >= 0;
          const pct = (Math.abs(driver.value) / maxAbsValue) * 100;
          const isHovered = hoveredFeature === driver.feature;

          return (
            <div
              key={driver.feature}
              onMouseEnter={() => setHoveredFeature(driver.feature)}
              onMouseLeave={() => setHoveredFeature(null)}
              className={`grid grid-cols-1 sm:grid-cols-[minmax(175px,235px)_1fr_64px] items-center gap-2 sm:gap-3 rounded-md px-2 py-1 transition-colors ${
                isHovered ? 'bg-slate-50' : ''
              }`}
            >
              <div
                className="text-xs font-medium text-slate-700 truncate"
                title={driver.label}
              >
                {driver.label}
              </div>

              {/* Track with vertical reference gridlines */}
              <div className="relative h-5 flex items-center">
                <div
                  className="pointer-events-none absolute inset-y-0 left-1/4 w-px border-l border-dashed border-slate-200"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-y-0 left-3/4 w-px border-l border-dashed border-slate-200"
                  aria-hidden="true"
                />

                {/* Left negative half */}
                <div className="w-1/2 h-full flex items-center justify-end pr-px">
                  {!isPositive && (
                    <div
                      className="h-3.5 rounded-l-xs bg-blue-600 transition-all duration-200"
                      style={{ width: `${Math.max(pct, 1.5)}%` }}
                    />
                  )}
                </div>

                {/* Zero axis */}
                <div
                  className="w-px h-5 bg-slate-300 shrink-0 z-10"
                  aria-hidden="true"
                />

                {/* Right positive half */}
                <div className="w-1/2 h-full flex items-center justify-start pl-px">
                  {isPositive && (
                    <div
                      className="h-3.5 rounded-r-xs bg-red-600 transition-all duration-200"
                      style={{ width: `${Math.max(pct, 1.5)}%` }}
                    />
                  )}
                </div>
              </div>

              <div
                className={`text-right font-mono text-xs font-semibold tabular-nums ${
                  driver.value > 0
                    ? 'text-red-700'
                    : driver.value < 0
                      ? 'text-blue-700'
                      : 'text-slate-500'
                }`}
              >
                {driver.value > 0 ? '+' : ''}
                {driver.value.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Axis Footer */}
      <div className="hidden sm:grid sm:grid-cols-[minmax(175px,235px)_1fr_64px] items-center gap-3 pt-2 border-t border-slate-100">
        <span className="text-[11px] text-slate-400">Feature group</span>
        <div className="grid grid-cols-5 text-[10px] font-mono text-slate-400 tabular-nums">
          <span className="text-left">−{maxAbsValue.toFixed(2)}</span>
          <span className="text-center">−{(maxAbsValue / 2).toFixed(2)}</span>
          <span className="text-center text-slate-600 font-semibold">0.00</span>
          <span className="text-center">+{(maxAbsValue / 2).toFixed(2)}</span>
          <span className="text-right">+{maxAbsValue.toFixed(2)}</span>
        </div>
        <span className="text-right text-[11px] text-slate-400">SHAP</span>
      </div>
    </section>
  );
};
