import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    ChevronDown,
    MapPin,
    ShoppingBag,
    User,
    UtensilsCrossed,
    ClipboardList,
    Home,
} from "lucide-react";
import BrandLogo from "../common/BrandLogo";
import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";
import { fetchAddresses } from "../../services/address.service";

const Header = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, isCustomer } = useAuth();
    const { totalItems } = useCart();
    const [defaultAddress, setDefaultAddress] = useState(null);
    const [addresses, setAddresses] = useState([]);
    const [locMenuOpen, setLocMenuOpen] = useState(false);

    useEffect(() => {
        let active = true;
        if (!isAuthenticated || !isCustomer) {
            setDefaultAddress(null);
            setAddresses([]);
            return undefined;
        }
        fetchAddresses()
            .then((res) => {
                if (!active) return;
                const list = res?.addresses || [];
                setAddresses(list);
                setDefaultAddress(
                    list.find((a) => a.isDefault) || list[0] || null
                );
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [isAuthenticated, isCustomer]);

    const locationLabel = defaultAddress
        ? `${defaultAddress.street}, ${defaultAddress.city}`
        : isAuthenticated
          ? "Add delivery address"
          : "Sign in to set location";

    const navLinkClass = ({ isActive }) =>
        `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
            isActive
                ? "bg-[#F45A00] text-white shadow-sm"
                : "text-[#171717] hover:bg-[#FFE9D6]/70 hover:text-[#F45A00]"
        }`;

    return (
        <header className="sticky top-0 z-40 border-b border-[#F0E5DC] bg-[#FFF4EA]/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                {/* Brand + Location */}
                <div className="flex min-w-0 items-center gap-3 md:gap-6">
                    <Link to="/" className="shrink-0" aria-label="QuickBite Home">
                        <BrandLogo size="sm" showTagline={false} />
                    </Link>

                    <div className="relative min-w-0">
                        <button
                            type="button"
                            onClick={() => setLocMenuOpen((prev) => !prev)}
                            className="flex max-w-[200px] items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-left border border-[#F0E5DC] shadow-xs transition hover:border-[#F45A00] sm:max-w-[260px]"
                        >
                            <MapPin className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#737373]">
                                    Deliver to
                                </p>
                                <p className="truncate text-xs font-bold text-[#171717]">
                                    {locationLabel}
                                </p>
                            </div>
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#737373]" />
                        </button>

                        {locMenuOpen && (
                            <div className="qb-animate-fade-up absolute left-0 mt-2 w-72 rounded-2xl border border-[#F0E5DC] bg-white p-3 shadow-xl z-50">
                                {isAuthenticated && isCustomer ? (
                                    <div className="space-y-2">
                                        <p className="px-1 text-xs font-bold uppercase tracking-wider text-[#737373]">
                                            Saved Addresses
                                        </p>
                                        {addresses.length === 0 ? (
                                            <p className="px-1 text-xs text-[#737373]">
                                                No saved addresses yet.
                                            </p>
                                        ) : (
                                            <div className="max-h-48 space-y-1.5 overflow-y-auto">
                                                {addresses.map((addr) => (
                                                    <button
                                                        key={addr._id}
                                                        type="button"
                                                        onClick={() => {
                                                            setDefaultAddress(addr);
                                                            setLocMenuOpen(false);
                                                        }}
                                                        className={`w-full rounded-xl border p-2 text-left text-xs transition ${
                                                            defaultAddress?._id === addr._id
                                                                ? "border-[#F45A00] bg-[#FFF4EA]"
                                                                : "border-[#F0E5DC] hover:bg-[#FFF4EA]/60"
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between font-bold text-[#171717]">
                                                            <span>{addr.addressType}</span>
                                                            {addr.isDefault && (
                                                                <span className="text-[10px] text-[#168A45]">
                                                                    Default
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="mt-0.5 truncate text-[#737373]">
                                                            {addr.street}, {addr.city}
                                                        </p>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLocMenuOpen(false);
                                                navigate("/profile/addresses");
                                            }}
                                            className="w-full rounded-xl bg-[#FFF4EA] py-2 text-center text-xs font-bold text-[#F45A00] hover:bg-[#FFE9D6]"
                                        >
                                            Manage Addresses
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-2 p-1">
                                        <p className="text-xs text-[#737373]">
                                            Sign in with your customer account to manage saved delivery locations.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLocMenuOpen(false);
                                                navigate("/login");
                                            }}
                                            className="qb-gradient-btn w-full rounded-xl py-2 text-xs font-bold text-white"
                                        >
                                            Sign In
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
                    <NavLink to="/" end className={navLinkClass}>
                        <Home className="h-4 w-4" />
                        Home
                    </NavLink>
                    <NavLink to="/restaurants" className={navLinkClass}>
                        <UtensilsCrossed className="h-4 w-4" />
                        Restaurants
                    </NavLink>
                    {isCustomer && (
                        <NavLink to="/orders" className={navLinkClass}>
                            <ClipboardList className="h-4 w-4" />
                            Orders
                        </NavLink>
                    )}
                    <NavLink to="/cart" className={navLinkClass}>
                        <ShoppingBag className="h-4 w-4" />
                        Cart
                        {totalItems > 0 && (
                            <span className="ml-0.5 rounded-full bg-white px-1.5 py-0.5 text-[11px] font-extrabold text-[#F45A00]">
                                {totalItems}
                            </span>
                        )}
                    </NavLink>
                </nav>

                {/* Right Profile / Auth CTA */}
                <div className="flex items-center gap-2">
                    {isAuthenticated ? (
                        <Link
                            to="/profile"
                            className="flex items-center gap-2 rounded-full border border-[#F0E5DC] bg-white px-3 py-1.5 text-sm font-semibold text-[#171717] shadow-xs transition hover:border-[#F45A00]"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F45A00] text-xs font-bold text-white">
                                {(user?.name || "U").charAt(0).toUpperCase()}
                            </span>
                            <span className="hidden max-w-[110px] truncate sm:inline">
                                {user?.name?.split(" ")[0] || "Account"}
                            </span>
                        </Link>
                    ) : (
                        <Link
                            to="/login"
                            className="qb-gradient-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white sm:text-sm"
                        >
                            <User className="h-4 w-4" />
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
