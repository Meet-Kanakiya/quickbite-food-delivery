export const ChefHatIcon = ({ className = "h-10 w-10" }) => (
    <svg
        viewBox="0 0 64 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
    >
        {/* Speed lines matching QuickBite reference logo */}
        <path
            d="M4 22H16M2 30H14M6 38H15"
            stroke="#F45A00"
            strokeWidth="3.5"
            strokeLinecap="round"
        />
        {/* Chef hat puff */}
        <path
            d="M22 36V28C17.5 27 15 22.8 16.2 18.2C17.4 13.8 21.8 11.4 26 12.6C28.1 8.5 32.5 6 37.5 6C42.8 6 47.4 8.8 49.4 13.1C53.6 12.2 57.8 15 58.6 19.3C59.4 23.6 56.5 27.6 52.2 28.4V36"
            stroke="#F45A00"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#FFF4EA"
        />
        {/* Hat band */}
        <rect
            x="21"
            y="36"
            width="32"
            height="10"
            rx="3"
            fill="#F45A00"
        />
        <path
            d="M27 25V31M37 23V31M46 25V31"
            stroke="#FF7A1A"
            strokeWidth="2.5"
            strokeLinecap="round"
        />
    </svg>
);

const BrandLogo = ({
    size = "md",
    stacked = false,
    showTagline = true,
    dark = false,
    className = "",
}) => {
    const sizes = {
        sm: { icon: "h-8 w-8", title: "text-xl", tag: "text-[10px]" },
        md: { icon: "h-10 w-11", title: "text-2xl", tag: "text-xs" },
        lg: { icon: "h-16 w-20", title: "text-4xl sm:text-5xl", tag: "text-sm" },
    }[size] || { icon: "h-10 w-11", title: "text-2xl", tag: "text-xs" };

    return (
        <div
            className={`inline-flex ${
                stacked ? "flex-col items-center text-center gap-1.5" : "items-center gap-2.5"
            } ${className}`}
        >
            <ChefHatIcon className={sizes.icon} />
            <div className="leading-none">
                <div className={`${sizes.title} font-extrabold italic tracking-tight`}>
                    <span className={dark ? "text-white" : "text-[#171717]"}>Quick</span>
                    <span className="text-[#F45A00]">Bite</span>
                </div>
                {showTagline && (
                    <p
                        className={`${sizes.tag} mt-1 font-semibold ${
                            dark ? "text-neutral-400" : "text-[#171717]/80"
                        }`}
                    >
                        Good Food. Fast!
                    </p>
                )}
            </div>
        </div>
    );
};

export default BrandLogo;
