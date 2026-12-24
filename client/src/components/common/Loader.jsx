import BrandLogo from "./BrandLogo";

const Loader = ({ label = "Loading...", fullScreen = false }) => {
    const inner = (
        <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <BrandLogo size="sm" stacked showTagline={false} />
            <div className="flex items-center gap-2 text-sm font-medium text-[#737373]">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F45A00] border-t-transparent" />
                <span>{label}</span>
            </div>
        </div>
    );

    if (fullScreen) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#FFF4EA] px-4">
                {inner}
            </div>
        );
    }

    return inner;
};

export default Loader;
