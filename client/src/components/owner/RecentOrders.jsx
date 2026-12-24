import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList } from "lucide-react";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import OrderStatusBadge from "./OrderStatusBadge";

const RecentOrders = ({ orders = [], loading = false, onSelectOrder }) => (
    <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#171717]">Recent Orders</h2>
            <Link
                to="/owner/orders"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#F45A00] hover:underline"
            >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
            </Link>
        </div>

        {loading ? (
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-100" />
                ))}
            </div>
        ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
                <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF4EA] text-[#F45A00]">
                    <ClipboardList className="h-6 w-6" />
                </span>
                <p className="text-sm font-bold text-[#171717]">No recent orders</p>
                <p className="mt-1 text-xs text-[#737373]">
                    Customer orders for your restaurants will appear here.
                </p>
            </div>
        ) : (
            <div className="divide-y divide-[#EEEEEE]">
                {orders.slice(0, 5).map((order) => (
                    <button
                        key={order._id}
                        type="button"
                        onClick={() => onSelectOrder?.(order)}
                        className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-[#F8F8F8] rounded-xl px-2 cursor-pointer"
                    >
                        <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#171717]">
                                #{order._id.slice(-6).toUpperCase()} •{" "}
                                <span className="font-semibold text-[#737373]">
                                    {order.userId?.name || "Customer"}
                                </span>
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-[#737373]">
                                {order.restaurantId?.restaurantName || "Kitchen"} •{" "}
                                {formatDateTime(order.createdAt)}
                            </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1">
                            <span className="text-xs font-extrabold text-[#171717]">
                                {formatCurrency(order.totalAmount)}
                            </span>
                            <OrderStatusBadge status={order.orderStatus} />
                        </div>
                    </button>
                ))}
            </div>
        )}
    </div>
);

export default RecentOrders;
