import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    ClipboardList,
    UtensilsCrossed,
    FolderTree,
    Store,
    BarChart3,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    X,
} from "lucide-react";
import BrandLogo from "../common/BrandLogo";

const NAV_ITEMS = [
    { to: "/owner", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/owner/orders", label: "Orders", icon: ClipboardList },
    { to: "/owner/menu", label: "Menu", icon: UtensilsCrossed },
    { to: "/owner/categories", label: "Categories", icon: FolderTree },
    { to: "/owner/restaurant", label: "Restaurant Info", icon: Store },
    { to: "/owner/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/owner/settings", label: "Settings", icon: Settings },
];

const OwnerSidebar = ({
    collapsed = false,
    onToggleCollapse,
    mobileOpen = false,
    onCloseMobile,
    onLogout,
}) => {
    const linkClass = ({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
            isActive
                ? "bg-gradient-to-r from-[#F45A00] to-[#FF7A1A] text-white shadow-md shadow-orange-950/30"
                : "text-neutral-400 hover:bg-white/10 hover:text-white"
        } ${collapsed ? "justify-center px-2.5" : ""}`;

    const content = (isMobile = false) => (
        <div className="flex h-full flex-col bg-[#171717] text-white">
            {/* Logo Bar */}
            <div
                className={`flex items-center border-b border-white/10 px-4 py-4 ${
                    collapsed && !isMobile ? "justify-center" : "justify-between"
                }`}
            >
                {(!collapsed || isMobile) && (
                    <BrandLogo size="sm" dark showTagline={false} />
                )}

                {isMobile ? (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close sidebar"
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="hidden rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white lg:inline-flex cursor-pointer"
                    >
                        {collapsed ? (
                            <ChevronRight className="h-4 w-4" />
                        ) : (
                            <ChevronLeft className="h-4 w-4" />
                        )}
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav
                aria-label="Owner dashboard navigation"
                className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
            >
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={isMobile ? onCloseMobile : undefined}
                            title={collapsed && !isMobile ? item.label : undefined}
                            className={linkClass}
                        >
                            <Icon className="h-5 w-5 shrink-0" />
                            {(!collapsed || isMobile) && <span>{item.label}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Bottom Logout */}
            <div className="border-t border-white/10 p-3">
                <button
                    type="button"
                    onClick={onLogout}
                    title={collapsed && !isMobile ? "Logout" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-neutral-400 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer ${
                        collapsed && !isMobile ? "justify-center px-2.5" : ""
                    }`}
                >
                    <LogOut className="h-5 w-5 shrink-0" />
                    {(!collapsed || isMobile) && <span>Logout</span>}
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Fixed Sidebar */}
            <aside
                className={`hidden shrink-0 transition-all duration-200 lg:block ${
                    collapsed ? "w-20" : "w-64"
                }`}
            >
                <div className="sticky top-0 h-screen">{content(false)}</div>
            </aside>

            {/* Mobile Drawer Sidebar */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-50 flex lg:hidden"
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
                        onClick={onCloseMobile}
                    />
                    <aside className="relative z-10 h-full w-68 max-w-[82vw] shadow-2xl">
                        {content(true)}
                    </aside>
                </div>
            )}
        </>
    );
};

export default OwnerSidebar;
