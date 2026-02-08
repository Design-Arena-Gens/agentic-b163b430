import { ReactNode } from "react";

export function KpiCard({
  label,
  value,
  hint,
  icon,
  trend,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  trend?: { direction: "up" | "down"; value: string };
}) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center gap-3 text-slate-500">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          {icon}
        </span>
        <span className="text-sm font-medium uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-3xl font-semibold text-slate-900">{value}</span>
        {trend ? (
          <span
            className={
              trend.direction === "up"
                ? "text-sm font-medium text-emerald-600"
                : "text-sm font-medium text-rose-500"
            }
          >
            {trend.direction === "up" ? "▲" : "▼"} {trend.value}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1 text-sm text-slate-400">{hint}</p> : null}
    </div>
  );
}
