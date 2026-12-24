const Button = ({
    children,
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    disabled = false,
    type = "button",
    className = "",
    ...props
}) => {
    const base =
        "inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F45A00]/40 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer";

    const variants = {
        primary: "qb-gradient-btn text-white",
        secondary:
            "bg-[#FFF4EA] text-[#F45A00] border border-[#F0E5DC] hover:bg-[#FFE9D6]",
        outline:
            "bg-white text-[#171717] border border-[#F0E5DC] hover:border-[#F45A00] hover:text-[#F45A00]",
        danger:
            "bg-rose-50 text-[#DC3545] border border-rose-200 hover:bg-rose-100",
        ghost: "bg-transparent text-[#737373] hover:text-[#171717] hover:bg-black/5",
    };

    const sizes = {
        sm: "px-3.5 py-2 text-xs",
        md: "px-5 py-3 text-sm",
        lg: "px-6 py-3.5 text-base",
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`${base} ${variants[variant] || variants.primary} ${
                sizes[size] || sizes.md
            } ${fullWidth ? "w-full" : ""} ${className}`}
            {...props}
        >
            {loading && (
                <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                />
            )}
            {children}
        </button>
    );
};

export default Button;
