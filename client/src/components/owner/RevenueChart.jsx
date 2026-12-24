import { useState } from "react";
import { formatCurrency } from "../../utils/formatters";

const RevenueChart = ({
    data = [],
    metric = "orders",
    timeframe = "daily",
    onTimeframeChange,
    title = "Orders Overview",
    loading = false,
}) => {
    const [hoveredIdx, setHoveredIdx] = useState(null);

    if (loading) {
        return (
            <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                <div className="h-5 w-40 animate-pulse rounded bg-gray-100" />
                <div className="mt-5 h-56 w-full animate-pulse rounded-xl bg-gray-100" />
            </div>
        );
    }

    const values = data.map((d) => Number(d[metric] || 0));
    const maxVal = Math.max(...values, 1);
    const width = 560;
    const height = 220;
    const padX = 44;
    const padTop = 20;
    const padBottom = 34;
    const plotW = width - padX - 18;
    const plotH = height - padTop - padBottom;

    const points = data.map((d, idx) => {
        const x =
            data.length > 1
                ? padX + (idx / (data.length - 1)) * plotW
                : padX + plotW / 2;
        const y = padTop + plotH - (Number(d[metric] || 0) / maxVal) * plotH;
        return { x, y, ...d };
    });

    const linePath = points
        .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(" ");

    const areaPath =
        points.length > 0
            ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
                  padTop + plotH
              ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(
                  1
              )} Z`
            : "";

    const yTicks = [0, 0.5, 1].map((ratio) => ({
        val: Math.round(maxVal * ratio),
        y: padTop + plotH - ratio * plotH,
    }));

    const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

    return (
        <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-base font-extrabold text-[#171717]">{title}</h2>
                    <p className="text-xs text-[#737373]">
                        {metric === "revenue" ? "Revenue trend (₹)" : "Order volume trend"}
                    </p>
                </div>

                {onTimeframeChange && (
                    <div className="inline-flex rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] p-1 text-xs font-bold">
                        {["daily", "weekly", "monthly"].map((tf) => (
                            <button
                                key={tf}
                                type="button"
                                onClick={() => onTimeframeChange(tf)}
                                className={`rounded-lg px-3 py-1 capitalize transition cursor-pointer ${
                                    timeframe === tf
                                        ? "bg-[#F45A00] text-white shadow-xs"
                                        : "text-[#737373] hover:text-[#171717]"
                                }`}
                            >
                                {tf}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {data.length === 0 ? (
                <div className="flex h-52 items-center justify-center text-sm text-[#737373]">
                    No order trend data available yet.
                </div>
            ) : (
                <div className="relative">
                    {activePoint && (
                        <div className="pointer-events-none absolute top-1 right-2 z-10 rounded-xl border border-[#EEEEEE] bg-[#171717] px-3 py-1.5 text-xs text-white shadow-lg">
                            <p className="font-bold">{activePoint.label}</p>
                            <p className="text-orange-300">
                                {activePoint.orders} order{activePoint.orders === 1 ? "" : "s"} •{" "}
                                {formatCurrency(activePoint.revenue)}
                            </p>
                        </div>
                    )}

                    <svg
                        viewBox={`0 0 ${width} ${height}`}
                        className="h-56 w-full overflow-visible"
                        role="img"
                        aria-label={title}
                    >
                        <defs>
                            <linearGradient id="qbOrangeArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#F45A00" stopOpacity="0.28" />
                                <stop offset="100%" stopColor="#FF7A1A" stopOpacity="0.02" />
                            </linearGradient>
                        </defs>

                        {/* Grid lines & Y labels */}
                        {yTicks.map((t, i) => (
                            <g key={i}>
                                <line
                                    x1={padX}
                                    y1={t.y}
                                    x2={width - 18}
                                    y2={t.y}
                                    stroke="#EEEEEE"
                                    strokeDasharray="4 4"
                                />
                                <text
                                    x={padX - 8}
                                    y={t.y + 4}
                                    textAnchor="end"
                                    fontSize="11"
                                    fill="#737373"
                                >
                                    {metric === "revenue" ? `₹${t.val}` : t.val}
                                </text>
                            </g>
                        ))}

                        {/* Area + Line */}
                        {areaPath && <path d={areaPath} fill="url(#qbOrangeArea)" />}
                        {linePath && (
                            <path
                                d={linePath}
                                fill="none"
                                stroke="#F45A00"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        )}

                        {/* Interactive Dots & X Labels */}
                        {points.map((p, idx) => (
                            <g
                                key={idx}
                                onMouseEnter={() => setHoveredIdx(idx)}
                                onMouseLeave={() => setHoveredIdx(null)}
                                className="cursor-pointer"
                            >
                                <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={hoveredIdx === idx ? 6 : 4.5}
                                    fill="#FFFFFF"
                                    stroke="#F45A00"
                                    strokeWidth="2.5"
                                />
                                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                                <text
                                    x={p.x}
                                    y={height - 10}
                                    textAnchor="middle"
                                    fontSize="11"
                                    fill="#737373"
                                >
                                    {p.label}
                                </text>
                            </g>
                        ))}
                    </svg>
                </div>
            )}
        </div>
    );
};

export default RevenueChart;
