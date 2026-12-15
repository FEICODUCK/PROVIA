// Grafik Batang Vertikal (Bar Chart)
export function BarChartCard({ title, subtitle, data, unit = "" }) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/70">
      <div className="mb-6">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="flex h-52 items-end justify-between gap-3 border-b border-slate-100 px-2 pb-2 pt-6">
        {data.map((item, idx) => {
          const heightPercent = Math.round((item.value / maxValue) * 100);

          return (
            <div
              key={`${item.id ?? item.label}-${idx}`}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              {/* Nilai di atas batang */}
              <span className="text-xs font-bold text-slate-700 transition-colors group-hover:text-[#6cb8f7]">
                {item.value}
                {unit}
              </span>

              {/* Batang Grafik */}
              <div className="flex h-36 w-full max-w-[44px] items-end justify-center rounded-t-lg bg-slate-100/80 p-1">
                <div
                  style={{ height: `${Math.max(heightPercent, 8)}%` }}
                  className="w-full rounded-md bg-[#6cb8f7] transition-all duration-500 group-hover:bg-slate-900"
                />
              </div>

              {/* Label Sumbu X */}
              <span className="text-center text-[11px] font-medium text-slate-500">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Grafik Lingkaran (Donut Chart SVG)
export function DonutChartCard({ title, subtitle, items }) {
  const total = items.reduce((acc, item) => acc + item.value, 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/70">
      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="flex flex-col items-center justify-around gap-6 sm:flex-row">
        {/* SVG Donut */}
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth="18"
            />
            {total > 0 &&
              items.map((item, idx) => {
                const percent = item.value / total;
                const strokeDasharray = `${percent * circumference} ${circumference}`;
                const strokeDashoffset = -cumulativePercent * circumference;
                cumulativePercent += percent;

                return (
                  <circle
                    key={`${item.label}-${idx}`}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="transparent"
                    stroke={item.color}
                    strokeWidth="18"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                );
              })}
          </svg>

          {/* Angka Total di Tengah Donut */}
          <div className="absolute flex flex-col items-center text-center">
            <span className="text-2xl font-extrabold text-slate-900">
              {total}
            </span>
            <span className="text-[11px] font-medium text-slate-400">Total</span>
          </div>
        </div>

        {/* Legenda */}
        <div className="flex w-full flex-col gap-2.5">
          {items.map((item, idx) => {
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <div
                key={`${item.label}-${idx}`}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-semibold text-slate-700">
                    {item.label}
                  </span>
                </div>
                <span className="font-bold text-slate-900">
                  {item.value}{" "}
                  <span className="font-normal text-slate-400">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}