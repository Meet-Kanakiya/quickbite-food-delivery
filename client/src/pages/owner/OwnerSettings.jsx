import { Link, useNavigate } from "react-router-dom";
import { Info, LogOut, Mail, Phone, Shield, Store, User } from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import useOwner from "../../hooks/useOwner";
import useToast from "../../hooks/useToast";
import { RESTAURANT_STATUS_META } from "../../utils/formatters";

const OwnerSettings = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { restaurants } = useOwner();
    const { showToast } = useToast();

    const handleLogout = () => {
        logout();
        showToast("Signed out from Owner Dashboard.", "info");
        navigate("/owner/login", { replace: true });
    };

    return (
        <OwnerLayout title="Settings" allowAllRestaurants>
            <div className="mx-auto max-w-4xl space-y-6">
                {/* Account Information */}
                <section className="rounded-2xl border border-[#EEEEEE] bg-white p-6 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] text-xl font-extrabold text-white">
                                {(user?.name || "O").charAt(0).toUpperCase()}
                            </span>
                            <div>
                                <h2 className="text-lg font-extrabold text-[#171717]">
                                    {user?.name || "Restaurant Owner"}
                                </h2>
                                <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-orange-200 bg-[#FFF4EA] px-2.5 py-0.5 text-[11px] font-bold text-[#F45A00]">
                                    <Shield className="h-3 w-3" />
                                    {user?.role || "restaurantOwner"}
                                </span>
                            </div>
                        </div>

                        <Button variant="danger" size="md" onClick={handleLogout}>
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </Button>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#EEEEEE] pt-5 sm:grid-cols-2">
                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <User className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Full Name
                                </p>
                                <p className="truncate text-sm font-bold text-[#171717]">
                                    {user?.name || "—"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <Mail className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Email Address
                                </p>
                                <p className="truncate text-sm font-bold text-[#171717]">
                                    {user?.email || "—"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <Phone className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Phone Number
                                </p>
                                <p className="truncate text-sm font-bold text-[#171717]">
                                    {user?.phoneNumber || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <Store className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Linked Restaurants
                                </p>
                                <p className="text-sm font-bold text-[#171717]">
                                    {restaurants.length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#EEEEEE] bg-[#FFF4EA]/60 p-3.5 text-xs text-[#737373]">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F45A00]" />
                        <p>
                            Self-service account profile editing and password updates are not yet
                            exposed by the backend API and will be enabled once profile update
                            endpoints are added.
                        </p>
                    </div>
                </section>

                {/* Owned Restaurants Quick Overview */}
                <section className="rounded-2xl border border-[#EEEEEE] bg-white p-6 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-extrabold text-[#171717]">
                                Your Restaurants
                            </h2>
                            <p className="text-xs text-[#737373]">
                                Manage hours, addresses, cuisines, and open/closed state from Restaurant Info.
                            </p>
                        </div>
                        <Link
                            to="/owner/restaurant"
                            className="text-xs font-bold text-[#F45A00] hover:underline"
                        >
                            Manage Restaurants →
                        </Link>
                    </div>

                    {restaurants.length === 0 ? (
                        <p className="text-sm text-[#737373]">
                            No restaurants linked yet.{" "}
                            <Link
                                to="/owner/restaurant"
                                className="font-bold text-[#F45A00] hover:underline"
                            >
                                Add your first restaurant
                            </Link>
                            .
                        </p>
                    ) : (
                        <div className="divide-y divide-[#EEEEEE]">
                            {restaurants.map((rest) => {
                                const meta =
                                    RESTAURANT_STATUS_META[rest.status] ||
                                    RESTAURANT_STATUS_META.Pending;
                                return (
                                    <div
                                        key={rest._id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-bold text-[#171717]">
                                                {rest.restaurantName}
                                            </p>
                                            <p className="text-xs text-[#737373]">
                                                {rest.isOpen ? "Currently Open" : "Currently Closed"} •{" "}
                                                {rest.openingTime || "09:00"} –{" "}
                                                {rest.closingTime || "23:00"}
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                                        >
                                            {meta.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </OwnerLayout>
    );
};

export default OwnerSettings;
