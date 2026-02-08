const height = 48;
const width = 160;

export function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (data.length === 0) {
    return <div className="text-xs text-slate-400">Not enough data</div>;
  }

  const max = Math.max(...data);
  const min = Math.min(...data);
  const normalize = (value: number) => {
    if (max === min) return height / 2;
    return height - ((value - min) / (max - min)) * height;
  };

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1 || 1)) * width;
      const y = normalize(value);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-12 w-40">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {data.map((value, index) => {
        const x = (index / (data.length - 1 || 1)) * width;
        const y = normalize(value);
        return <circle key={index} cx={x} cy={y} r={3} fill={color} />;
      })}
    </svg>
  );
}
