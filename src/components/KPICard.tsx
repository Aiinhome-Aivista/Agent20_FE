import React from "react";

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  delta?: number;
  goodWhen?: "up" | "down";
  riskLevel?: "low" | "medium" | "high";
  subtitle?: string;
  benchmark?: string;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  unit = "",
  icon,
  delta,
  goodWhen,
  riskLevel,
  subtitle,
  benchmark,
}) => {
  // Delta color logic
  const getDeltaColor = () => {
    if (delta === undefined || delta === null) return "";
    if (goodWhen === "up") return delta >= 0 ? "text-emerald-600" : "text-red-500";
    if (goodWhen === "down") return delta <= 0 ? "text-emerald-600" : "text-red-500";
    return "text-slate-500";
  };

  // Risk level badge
  const getRiskBadge = () => {
    if (!riskLevel) return null;
    const map = {
      high: "bg-red-50 text-red-700 border-red-100",
      medium: "bg-amber-50 text-amber-700 border-amber-100",
      low: "bg-emerald-50 text-emerald-700 border-emerald-100",
    };
    return (
      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${map[riskLevel]}`}>
        {riskLevel} risk
      </span>
    );
  };

  // Icon background color based on risk
  const iconBg = () => {
    if (riskLevel === "high") return "bg-red-50 text-red-600";
    if (riskLevel === "medium") return "bg-amber-50 text-amber-600";
    return "bg-brand-50 text-brand-600";
  };

  const cardBorder = () => {
    if (riskLevel === "high") return "border-red-200/60";
    if (riskLevel === "medium") return "border-amber-200/60";
    return "border-gray-200";
  };

  return (
    <div className={`bg-white border ${cardBorder()} rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight">
          {title}
        </p>
        {icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg()}`}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end gap-1.5 mb-1">
        <span className="text-xl font-bold text-gray-900 leading-none">
          {value}
        </span>
        {unit && <span className="text-sm text-gray-500 leading-none mb-0.5">{unit}</span>}
      </div>

      <div className="flex items-center justify-between mt-2 flex-wrap gap-1">
        <div className="flex items-center gap-2">
          {delta !== undefined && delta !== null && (
            <span className={`text-xs font-semibold ${getDeltaColor()}`}>
              {delta > 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
            </span>
          )}
          {subtitle && (
            <span className="text-[11px] text-gray-400">{subtitle}</span>
          )}
        </div>
        {getRiskBadge()}
      </div>

      {benchmark && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <span className="text-[10px] text-gray-400">Benchmark: {benchmark}</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
