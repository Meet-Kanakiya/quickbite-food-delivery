import { Link } from "react-router-dom";
import { Zap, ShieldCheck, Star, Headphones } from "lucide-react";
import BrandLogo from "../common/BrandLogo";

const TRUST_BADGES = [
    { icon: Zap, label: "Fast Delivery" },
    { icon: ShieldCheck, label: "Trusted Checkout" },
    { icon: Star, label: "Verified Kitchens" },
    { icon: Headphones, label: "Reliable Support" },
];

const Footer = () => (
    <footer className="hidden border-t border-[#F0E5DC] bg-white/85 py-10 md:block">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 lg:flex-row">
            <div className="flex items-center gap-6">
                <BrandLogo size="sm" />
                <p
                    className="text-2xl text-[#171717]"
                    style={{ fontFamily: "var(--font-script)" }}
                >
                    Delicious Food, Delivered Happiness
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
                {TRUST_BADGES.map((badge) => {
                    const Icon = badge.icon;
                    return (
                        <div key={badge.label} className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF4EA] text-[#F45A00]">
                                <Icon className="h-4 w-4" />
                            </span>
                            <span className="text-xs font-semibold text-[#171717]">
                                {badge.label}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-[#737373]">
                <Link to="/restaurants" className="hover:text-[#F45A00]">
                    Restaurants
                </Link>
                <Link to="/cart" className="hover:text-[#F45A00]">
                    Cart
                </Link>
                <Link to="/orders" className="hover:text-[#F45A00]">
                    Orders
                </Link>
                <span>© {new Date().getFullYear()} QuickBite</span>
            </div>
        </div>
    </footer>
);

export default Footer;
