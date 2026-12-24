import RevenueChart from "./RevenueChart";

const OrdersChart = (props) => (
    <RevenueChart metric="orders" title="Orders Trend" {...props} />
);

export default OrdersChart;
