import { forwardRef } from "react";

const Input = forwardRef(
    (
        {
            label,
            error,
            icon: Icon,
            rightElement,
            id,
            className = "",
            containerClassName = "",
            ...props
        },
        ref
    ) => {
        const inputId = id || props.name;
        return (
            <div className={`space-y-1.5 ${containerClassName}`}>
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-xs font-semibold tracking-wide text-[#171717]"
                    >
                        {label}
                    </label>
                )}
                <div className="relative flex items-center">
                    {Icon && (
                        <Icon
                            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#737373]"
                            aria-hidden="true"
                        />
                    )}
                    <input
                        ref={ref}
                        id={inputId}
                        className={`w-full rounded-2xl border bg-white py-3 text-sm text-[#171717] placeholder:text-[#737373]/75 transition focus:outline-none focus:ring-2 ${
                            Icon ? "pl-10" : "pl-4"
                        } ${rightElement ? "pr-11" : "pr-4"} ${
                            error
                                ? "border-[#DC3545] focus:ring-[#DC3545]/20"
                                : "border-[#F0E5DC] focus:border-[#F45A00] focus:ring-[#F45A00]/20"
                        } ${className}`}
                        {...props}
                    />
                    {rightElement && (
                        <div className="absolute right-3 flex items-center">
                            {rightElement}
                        </div>
                    )}
                </div>
                {error && (
                    <p className="text-xs font-medium text-[#DC3545]">{error}</p>
                )}
            </div>
        );
    }
);

Input.displayName = "Input";

export default Input;
