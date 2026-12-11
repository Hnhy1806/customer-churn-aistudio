import React from 'react';

interface ChurnGaugeProps {
  probability: number;
  threshold: number;
  riskLevel: string;
}

function getTierColor(riskLevel: string): string {
  switch (riskLevel) {
    case 'Critical':
      return '#DC2626';
    case 'High':
      return '#EA580C';
    case 'Medium':
      return '#D97706';
    default:
      return '#16A34A';
  }
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 180) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

export const ChurnGauge: React.FC<ChurnGaugeProps> = ({
  probability,
  threshold,
  riskLevel,
}) => {
  const clampedProb = Math.min(1, Math.max(0, probability));
  const clampedThreshold = Math.min(1, Math.max(0, threshold));

  const cx = 120;
  const cy = 112;
  const radius = 88;

  const probAngle = clampedProb * 180;
  const thresholdAngle = clampedThreshold * 180;

  const needleTip = polarToCartesian(cx, cy, radius - 14, probAngle);
  const threshInner = polarToCartesian(cx, cy, radius - 11, thresholdAngle);
  const threshOuter = polarToCartesian(cx, cy, radius + 11, thresholdAngle);
  const activeColor = getTierColor(riskLevel);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 240 138"
        className="w-full max-w-[230px] overflow-visible"
        role="img"
        aria-label={`Churn probability gauge showing ${(clampedProb * 100).toFixed(1)} percent (${riskLevel} risk)`}
      >
        {/* Background zone segments: Low (0-30%), Medium (30-50%), High (50-70%), Critical (70-100%) */}
        <path
          d={describeArc(cx, cy, radius, 0, 54)}
          fill="none"
          stroke="#DCFCE7"
          strokeWidth="14"
          strokeLinecap="butt"
        />
        <path
          d={describeArc(cx, cy, radius, 54, 90)}
          fill="none"
          stroke="#FEF3C7"
          strokeWidth="14"
          strokeLinecap="butt"
        />
        <path
          d={describeArc(cx, cy, radius, 90, 126)}
          fill="none"
          stroke="#FFEDD5"
          strokeWidth="14"
          strokeLinecap="butt"
        />
        <path
          d={describeArc(cx, cy, radius, 126, 180)}
          fill="none"
          stroke="#FEE2E2"
          strokeWidth="14"
          strokeLinecap="butt"
        />

        {/* Active progress arc */}
        {probAngle > 0.5 && (
          <path
            d={describeArc(cx, cy, radius, 0, probAngle)}
            fill="none"
            stroke={activeColor}
            strokeWidth="14"
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        )}

        {/* Decision threshold marker tick */}
        <line
          x1={threshInner.x}
          y1={threshInner.y}
          x2={threshOuter.x}
          y2={threshOuter.y}
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="transition-all duration-300"
        />
        <circle cx={cx} cy={cy} r="5" fill="#0F172A" />

        {/* Scale labels */}
        <text
          x="22"
          y="128"
          textAnchor="middle"
          className="fill-slate-400 font-mono text-[10px]"
        >
          0%
        </text>
        <text
          x={threshOuter.x - 4}
          y={threshOuter.y - 6}
          textAnchor="middle"
          className="fill-slate-700 font-mono text-[10px] font-semibold"
        >
          {Math.round(clampedThreshold * 100)}%
        </text>
        <text
          x="218"
          y="128"
          textAnchor="middle"
          className="fill-slate-400 font-mono text-[10px]"
        >
          100%
        </text>
      </svg>

      <div className="-mt-2 text-center">
        <div className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
          {(clampedProb * 100).toFixed(1)}%
        </div>
        <div className="text-xs font-medium text-slate-500 mt-0.5">
          Predicted Churn Probability
        </div>
      </div>
    </div>
  );
};
