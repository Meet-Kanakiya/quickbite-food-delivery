import Button from "./Button";

const EmptyState = ({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
}) => (
    <div className="qb-card mx-auto flex max-w-md flex-col items-center rounded-3xl px-6 py-10 text-center">
        {Icon && (
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4EA] text-[#F45A00]">
                <Icon className="h-8 w-8" />
            </div>
        )}
        <h3 className="text-lg font-bold text-[#171717]">{title}</h3>
        {description && (
            <p className="mt-1.5 text-sm text-[#737373]">{description}</p>
        )}
        {actionLabel && onAction && (
            <div className="mt-5">
                <Button onClick={onAction} size="md">
                    {actionLabel}
                </Button>
            </div>
        )}
    </div>
);

export default EmptyState;
