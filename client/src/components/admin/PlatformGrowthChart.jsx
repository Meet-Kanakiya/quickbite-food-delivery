import { useState } from "react";
import { formatCurrency } from "../../utils/formatters";

const PlatformGrowthChart = ({
    data = [],
    months = 6,
    onMonthsChange,
    title = "Platform Growth",
    loading = false,
}) => {
    const [hoveredIdx, setHoveredIdx] = useState(null);

    if (loading) {
        return (
            <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                <div className="h-5 w-44 animate-pulse rounded bg-gray-100" />
                <div className="mt-5 h-60 w-full animate-pulse rounded-xl bg-gray-100" />
            </div>
        );
    }

    const maxVal = Math.max(
        ...data.map((d) => Math.max(Number(d.users || 0), Number(d.orders || 0))),
        1
    );
    const width = 560;
    const height = 225;
    const padX = 40;
    const padTop = 18;
    const padBottom = 34;
    const plotW = width - padX - 18;
    const plotH = height - padTop - padBottom;

    const getX = (idx) =>
        data.length > 1 ? padX + (idx / (data.length - 1)) * plotW : padX + plotW / 2;
    const getY = (val) => padTop + plotH - (Number(val || 0) / maxVal) * plotH;

    const points = data.map((d, idx) => ({
        x: getX(idx),
        yUsers: getY(d.users),
        yOrders: getY(d.orders),
        ...d,
    }));

    const buildLine = (key) =>
        points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p[key].toFixed(1)}`).join(" ");

    const usersPath = buildLine("yUsers");
    const ordersPath = buildLine("yOrders");
    const ordersArea =
        points.length > 0
            ? `${ordersPath} L ${points[points.length - 1].x.toFixed(1)} ${(
                  padTop + plotH
              ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
            : "";

    const yTicks = [0, 0.5, 1].map((ratio) => ({
        val: Math.round(maxVal * ratio),
        y: padTop + plotH - ratio * plotH,
    }));

    const active = hoveredIdx !== null ? points[hoveredIdx] : null;

    return (
        <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-extrabold text-[#171717]">{title}</h2>
                    <div className="mt-1 flex items-center gap-4 text-xs font-semibold text-[#737373]">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#F45A00]" />
                            Users
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#FFA366]" />
                            Orders
                        </span>
                    </div>
                </div>

                {onMonthsChange && (
                    <div className="inline-flex rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] p-1 text-xs font-bold">
                        {[
                            { value: 6, label: "6 Months" },
                            { value: 12, label: "12 Months" },
                        ].map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => onMonthsChange(opt.value)}
                                className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                                    months === opt.value
                                        ? "bg-[#F45A00] text-white shadow-xs"
                                        : "text-[#737373] hover:text-[#171717]"
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {data.length === 0 ? (
                <div className="flex h-56 items-center justify-center text-sm text-[#737373]">
                    No historical growth data recorded yet.
                </div>
            ) : (
                <div className="relative">
                    {active && (
                        <div className="pointer-events-none absolute top-1 right-2 z-10 rounded-xl border border-[#EEEEEE] bg-[#171717] px-3 py-2 text-xs text-white shadow-lg">
                            <p className="font-bold">{active.label}</p>
                            <p className="text-[#FF7A1A]">New Users: {active.users}</p>
                            <p className="text-orange-200">
                                Orders: {active.orders} ({formatCurrency(active.grossRevenue)})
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
                            <linearGradient id="qbAdminOrdersArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#FFA366" stopOpacity="0.26" />
                                <stop offset="100%" stopColor="#FFA366" stopOpacity="0.02" />
                            </linearGradient>
                        </defs>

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
                                    {t.val}
                                </text>
                            </g>
                        ))}

                        {ordersArea && <path d={ordersArea} fill="url(#qbAdminOrdersArea)" />}
                        {ordersPath && (
                            <path
                                d={ordersPath}
                                fill="none"
                                stroke="#FFA366"
                                strokeWidth="2.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        )}
                        {usersPath && (
                            <path
                                d={usersPath}
                                fill="none"
                                stroke="#F45A00"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        )}

                        {points.map((p, idx) => (
                            <g
                                key={idx}
                                onMouseEnter={() => setHoveredIdx(idx)}
                                onMouseLeave={() => setHoveredIdx(null)}
                                className="cursor-pointer"
                            >
                                <circle
                                    cx={p.x}
                                    cy={p.yOrders}
                                    r={hoveredIdx === idx ? 5 : 3.8}
                                    fill="#FFFFFF"
                                    stroke="#FFA366"
                                    strokeWidth="2.2"
                                />
                                <circle
                                    cx={p.x}
                                    cy={p.yUsers}
                                    r={hoveredIdx === idx ? 5.5 : 4}
                                    fill="#FFFFFF"
                                    stroke="#F45A00"
                                    strokeWidth="2.4"
                                />
                                <circle cx={p.x} cy={p.yUsers} r="14" fill="transparent" />
                                <text
                                    x={p.x}
                                    y={height - 10}
                                    textAnchor="middle"
                                    fontSize="10.5"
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

export default PlatformGrowthChart;
