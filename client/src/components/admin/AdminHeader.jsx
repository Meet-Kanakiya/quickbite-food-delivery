import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Settings, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";

const AdminHeader = ({ title, onOpenMobileMenu, onLogout }) => {
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-30 border-b border-[#EEEEEE] bg-white px-4 py-3.5 sm:px-6">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onOpenMobileMenu}
                        aria-label="Open navigation menu"
                        className="rounded-xl border border-[#EEEEEE] p-2 text-[#171717] hover:border-[#F45A00] lg:hidden cursor-pointer"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-xl font-extrabold text-[#171717] sm:text-2xl">
                            {title}
                        </h1>
                        <span className="hidden items-center gap-1 rounded-full border border-orange-200 bg-[#FFF4EA] px-2.5 py-0.5 text-[11px] font-bold text-[#F45A00] sm:inline-flex">
                            <ShieldCheck className="h-3 w-3" />
                            Admin Panel
                        </span>
                    </div>
                </div>

                {/* Admin Profile Dropdown */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setMenuOpen((p) => !p)}
                        className="flex items-center gap-2 rounded-full border border-[#EEEEEE] bg-[#F8F8F8] py-1 pr-3 pl-1.5 text-sm font-semibold text-[#171717] transition hover:border-[#F45A00] cursor-pointer"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] text-xs font-extrabold text-white">
                            {(user?.name || "A").charAt(0).toUpperCase()}
                        </span>
                        <span className="hidden max-w-[140px] truncate sm:inline">
                            {user?.name || "Admin"}
                        </span>
                        <ChevronDown className="h-4 w-4 text-[#737373]" />
                    </button>

                    {menuOpen && (
                        <div className="qb-animate-fade-up absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-[#EEEEEE] bg-white p-2 shadow-xl">
                            <div className="border-b border-[#EEEEEE] px-3 py-2">
                                <p className="truncate text-xs font-extrabold text-[#171717]">
                                    {user?.name || "Administrator"}
                                </p>
                                <p className="truncate text-[11px] text-[#737373]">
                                    {user?.email}
                                </p>
                            </div>
                            <Link
                                to="/admin/settings"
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
        </header>
    );
};

export default AdminHeader;
