const StatCard = ({ label, value, subLabel, icon: Icon, loading = false }) => {
    if (loading) {
        return (
            <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
                <div className="mt-3 h-8 w-28 animate-pulse rounded bg-gray-100" />
                <div className="mt-2 h-3 w-32 animate-pulse rounded bg-gray-100" />
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs transition hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold text-[#737373]">{label}</p>
                    <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                        {value}
                    </p>
                </div>
                {Icon && (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4EA] text-[#F45A00]">
                        <Icon className="h-5 w-5" />
                    </span>
                )}
            </div>
            {subLabel && (
                <p className="mt-2.5 text-xs font-semibold text-[#168A45]">
                    {subLabel}
                </p>
            )}
        </div>
    );
};

export default StatCard;
