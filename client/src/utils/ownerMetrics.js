import { ORDER_STATUSES } from "./orderConstants";

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const formatDayLabel = (date) =>
    date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

const formatMonthLabel = (date) =>
    date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });

export const computeOrderMetrics = (orders = []) => {
    const validOrders = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const deliveredOrders = orders.filter((o) => o.orderStatus === "DELIVERED");
    const cancelledOrders = orders.filter((o) => o.orderStatus === "CANCELLED");
    const activeOrders = orders.filter((o) =>
        ["PLACED", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY"].includes(o.orderStatus)
    );

    const totalRevenue = validOrders.reduce(
        (sum, o) => sum + Number(o.totalAmount || 0),
        0
    );
    const averageOrderValue =
        validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

    return {
        totalOrders: orders.length,
        activeOrdersCount: activeOrders.length,
        deliveredCount: deliveredOrders.length,
        cancelledCount: cancelledOrders.length,
        nonCancelledCount: validOrders.length,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        averageOrderValue: Math.round(averageOrderValue * 100) / 100,
    };
};

export const buildTimeSeries = (orders = [], timeframe = "daily") => {
    const now = new Date();
    const buckets = [];

    if (timeframe === "daily") {
        // Last 7 days
        for (let i = 6; i >= 0; i -= 1) {
            const d = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i));
            const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
            buckets.push({ key, label: formatDayLabel(d), orders: 0, revenue: 0 });
        }
        orders.forEach((o) => {
            const dt = new Date(o.createdAt);
            if (Number.isNaN(dt.getTime())) return;
            const key = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
            const bucket = buckets.find((b) => b.key === key);
            if (bucket) {
                bucket.orders += 1;
                if (o.orderStatus !== "CANCELLED") {
                    bucket.revenue += Number(o.totalAmount || 0);
                }
            }
        });
    } else if (timeframe === "weekly") {
        // Last 6 weeks
        for (let i = 5; i >= 0; i -= 1) {
            const end = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7));
            const start = startOfDay(new Date(end.getFullYear(), end.getMonth(), end.getDate() - 6));
            buckets.push({
                start: start.getTime(),
                end: end.getTime() + 86399999,
                label: formatDayLabel(start),
                orders: 0,
                revenue: 0,
            });
        }
        orders.forEach((o) => {
            const ts = new Date(o.createdAt).getTime();
            if (Number.isNaN(ts)) return;
            const bucket = buckets.find((b) => ts >= b.start && ts <= b.end);
            if (bucket) {
                bucket.orders += 1;
                if (o.orderStatus !== "CANCELLED") {
                    bucket.revenue += Number(o.totalAmount || 0);
                }
            }
        });
    } else {
        // Last 6 months
        for (let i = 5; i >= 0; i -= 1) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            buckets.push({ key, label: formatMonthLabel(d), orders: 0, revenue: 0 });
        }
        orders.forEach((o) => {
            const dt = new Date(o.createdAt);
            if (Number.isNaN(dt.getTime())) return;
            const key = `${dt.getFullYear()}-${dt.getMonth()}`;
            const bucket = buckets.find((b) => b.key === key);
            if (bucket) {
                bucket.orders += 1;
                if (o.orderStatus !== "CANCELLED") {
                    bucket.revenue += Number(o.totalAmount || 0);
                }
            }
        });
    }

    return buckets.map((b) => ({
        label: b.label,
        orders: b.orders,
        revenue: Math.round(b.revenue * 100) / 100,
    }));
};

export const computeStatusDistribution = (orders = []) => {
    const counts = {};
    ORDER_STATUSES.forEach((s) => {
        counts[s] = 0;
    });
    orders.forEach((o) => {
        if (counts[o.orderStatus] !== undefined) {
            counts[o.orderStatus] += 1;
        }
    });
    return ORDER_STATUSES.map((status) => ({
        status,
        count: counts[status],
    }));
};

export const computeTopFoods = (orders = [], limit = 5) => {
    const map = new Map();
    orders.forEach((o) => {
        if (o.orderStatus === "CANCELLED") return;
        (o.items || []).forEach((item) => {
            const key = item.foodId || item.foodName;
            const existing = map.get(key) || {
                name: item.foodName,
                quantity: 0,
                revenue: 0,
            };
            existing.quantity += Number(item.quantity || 0);
            existing.revenue += Number(item.price || 0) * Number(item.quantity || 0);
            map.set(key, existing);
        });
    });

    return Array.from(map.values())
        .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
        .slice(0, limit);
};
