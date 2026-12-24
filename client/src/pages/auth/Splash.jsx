import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BrandLogo from "../../components/common/BrandLogo";
import useAuth from "../../hooks/useAuth";

const Splash = ({ onComplete }) => {
    const navigate = useNavigate();
    const { user, isAuthenticated, isCustomer, loading } = useAuth();

    useEffect(() => {
        if (loading) return undefined;
        const timer = setTimeout(() => {
            sessionStorage.setItem("quickbite_splash_seen", "1");
            if (onComplete) {
                onComplete();
                return;
            }
            if (isAuthenticated && isCustomer) {
                navigate("/", { replace: true });
            } else if (isAuthenticated && user?.role === "restaurantOwner") {
                navigate("/owner", { replace: true });
            } else if (isAuthenticated && user?.role === "admin") {
                navigate("/admin", { replace: true });
            } else if (isAuthenticated) {
                navigate("/access-denied", { replace: true });
            } else {
                navigate("/login", { replace: true });
            }
        }, 1400);

        return () => clearTimeout(timer);
    }, [isAuthenticated, isCustomer, loading, navigate, onComplete, user?.role]);

    return (
        <div className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFF4EA] via-white to-[#FFF4EA]">
            {/* Top warm spacing + centered Brand Logo */}
            <div className="qb-animate-splash flex flex-1 flex-col items-center justify-center px-6 pt-12 pb-6 text-center">
                <BrandLogo size="lg" stacked />
                <p
                    className="mt-4 text-2xl text-[#737373] sm:text-3xl"
                    style={{ fontFamily: "var(--font-script)" }}
                >
                    Delicious Food, Delivered Happiness
                </p>
            </div>

            {/* Reference dish bowl + curved orange footer wave */}
            <div className="relative flex w-full flex-col items-center">
                <div className="relative z-10 -mb-16 h-56 w-56 overflow-hidden rounded-full border-4 border-white shadow-2xl sm:h-64 sm:w-64">
                    <img
                        src="/images/biryani.jpg"
                        alt="QuickBite signature biryani bowl"
                        className="h-full w-full object-cover"
                    />
                </div>

                <div className="w-full rounded-t-[48%] bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] pt-24 pb-10 text-center shadow-inner">
                    <div className="flex items-center justify-center gap-2">
                        <span className="h-2 w-6 rounded-full bg-white" />
                        <span className="h-2 w-2 rounded-full bg-white/50" />
                        <span className="h-2 w-2 rounded-full bg-white/50" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Splash;
