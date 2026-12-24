import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, ChevronDown, Settings, LogOut } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import RestaurantSelector from "./RestaurantSelector";

const OwnerHeader = ({
    title,
    allowAllRestaurants = true,
    onOpenMobileMenu,
    onLogout,
}) => {
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-30 border-b border-[#EEEEEE] bg-white px-4 py-3.5 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onOpenMobileMenu}
                        aria-label="Open navigation menu"
                        className="rounded-xl border border-[#EEEEEE] p-2 text-[#171717] hover:border-[#F45A00] lg:hidden cursor-pointer"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <h1 className="text-xl font-extrabold text-[#171717] sm:text-2xl">
                        {title}
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <RestaurantSelector
                        allowAll={allowAllRestaurants}
                        className="hidden sm:inline-flex"
                    />

                    {/* Owner Profile Dropdown */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((p) => !p)}
                            className="flex items-center gap-2 rounded-full border border-[#EEEEEE] bg-[#F8F8F8] py-1 pr-3 pl-1.5 text-sm font-semibold text-[#171717] transition hover:border-[#F45A00] cursor-pointer"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] text-xs font-extrabold text-white">
                                {(user?.name || "O").charAt(0).toUpperCase()}
                            </span>
                            <span className="hidden max-w-[120px] truncate sm:inline">
                                {user?.name || "Owner"}
                            </span>
                            <ChevronDown className="h-4 w-4 text-[#737373]" />
                        </button>

                        {menuOpen && (
                            <div className="qb-animate-fade-up absolute right-0 mt-2 w-52 rounded-2xl border border-[#EEEEEE] bg-white p-2 shadow-xl z-40">
                                <div className="border-b border-[#EEEEEE] px-3 py-2">
                                    <p className="truncate text-xs font-extrabold text-[#171717]">
                                        {user?.name}
                                    </p>
                                    <p className="truncate text-[11px] text-[#737373]">
                                        {user?.email}
                                    </p>
                                </div>
                                <Link
                                    to="/owner/settings"
                                    onClick={() => setMenuOpen(false)}
                                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F8F8F8]"
                                >
                                    <Settings className="h-4 w-4 text-[#737373]" />
                                    Settings
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onLogout();
                                    }}
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#DC3545] hover:bg-rose-50 cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Restaurant Selector */}
            <div className="mt-2.5 sm:hidden">
                <RestaurantSelector allowAll={allowAllRestaurants} className="w-full" />
            </div>
        </header>
    );
};

export default OwnerHeader;
