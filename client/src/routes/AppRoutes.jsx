import { Suspense, lazy, useState } from "react";
import { Outlet, Route, Routes } from "react-router-dom";
import Loader from "../components/common/Loader";
import {
    AdminProtectedRoute,
    CustomerProtectedRoute,
    OwnerProtectedRoute,
    PublicOnlyRoute,
} from "./ProtectedRoute";
import { OwnerProvider } from "../context/OwnerContext";
import Splash from "../pages/auth/Splash";

const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const OwnerLogin = lazy(() => import("../pages/owner/OwnerLogin"));
const OwnerDashboard = lazy(() => import("../pages/owner/OwnerDashboard"));
const OwnerOrders = lazy(() => import("../pages/owner/OwnerOrders"));
const OwnerMenu = lazy(() => import("../pages/owner/OwnerMenu"));
const OwnerCategories = lazy(() => import("../pages/owner/OwnerCategories"));
const OwnerRestaurantInfo = lazy(() => import("../pages/owner/OwnerRestaurantInfo"));
const OwnerAnalytics = lazy(() => import("../pages/owner/OwnerAnalytics"));
const OwnerSettings = lazy(() => import("../pages/owner/OwnerSettings"));
const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("../pages/admin/AdminUsers"));
const AdminRestaurants = lazy(() => import("../pages/admin/AdminRestaurants"));
const AdminRestaurantDetail = lazy(() => import("../pages/admin/AdminRestaurantDetail"));
const AdminOrders = lazy(() => import("../pages/admin/AdminOrders"));
const AdminCategories = lazy(() => import("../pages/admin/AdminCategories"));
const AdminFoods = lazy(() => import("../pages/admin/AdminFoods"));
const AdminAnalytics = lazy(() => import("../pages/admin/AdminAnalytics"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"));
const Home = lazy(() => import("../pages/home/Home"));
const RestaurantListing = lazy(() => import("../pages/restaurant/RestaurantListing"));
const RestaurantDetails = lazy(() => import("../pages/restaurant/RestaurantDetails"));
const FoodDetails = lazy(() => import("../pages/food/FoodDetails"));
const Cart = lazy(() => import("../pages/cart/Cart"));
const Checkout = lazy(() => import("../pages/checkout/Checkout"));
const OrderSuccess = lazy(() => import("../pages/orders/OrderSuccess"));
const OrderHistory = lazy(() => import("../pages/orders/OrderHistory"));
const OrderDetails = lazy(() => import("../pages/orders/OrderDetails"));
const Profile = lazy(() => import("../pages/profile/Profile"));
const AddressList = lazy(() => import("../pages/profile/AddressList"));
const AccessDenied = lazy(() => import("../pages/system/AccessDenied"));
const NotFound = lazy(() => import("../pages/system/NotFound"));

const HomeWithSplashGate = () => {
    const [splashSeen] = useState(
        () => sessionStorage.getItem("quickbite_splash_seen") === "1"
    );

    if (!splashSeen) {
        return <Splash />;
    }

    return <Home />;
};

const AppRoutes = () => (
    <Suspense fallback={<Loader fullScreen label="Loading QuickBite..." />}>
        <Routes>
            <Route path="/splash" element={<Splash />} />

            <Route
                path="/login"
                element={
                    <PublicOnlyRoute>
                        <Login />
                    </PublicOnlyRoute>
                }
            />
            <Route
                path="/register"
                element={
                    <PublicOnlyRoute>
                        <Register />
                    </PublicOnlyRoute>
                }
            />
            <Route
                path="/owner/login"
                element={
                    <PublicOnlyRoute portal="owner">
                        <OwnerLogin />
                    </PublicOnlyRoute>
                }
            />
            <Route
                path="/admin/login"
                element={
                    <PublicOnlyRoute portal="admin">
                        <AdminLogin />
                    </PublicOnlyRoute>
                }
            />

            {/* Public Customer Discovery */}
            <Route path="/" element={<HomeWithSplashGate />} />
            <Route path="/restaurants" element={<RestaurantListing />} />
            <Route path="/restaurants/:restaurantId" element={<RestaurantDetails />} />
            <Route path="/foods/:foodId" element={<FoodDetails />} />

            {/* Customer-Only Protected Routes */}
            <Route
                path="/cart"
                element={
                    <CustomerProtectedRoute>
                        <Cart />
                    </CustomerProtectedRoute>
                }
            />
            <Route
                path="/checkout"
                element={
                    <CustomerProtectedRoute>
                        <Checkout />
                    </CustomerProtectedRoute>
                }
            />
            <Route
                path="/orders"
                element={
                    <CustomerProtectedRoute>
                        <OrderHistory />
                    </CustomerProtectedRoute>
                }
            />
            <Route
                path="/orders/success/:orderId"
                element={
                    <CustomerProtectedRoute>
                        <OrderSuccess />
                    </CustomerProtectedRoute>
                }
            />
            <Route
                path="/orders/:orderId"
                element={
                    <CustomerProtectedRoute>
                        <OrderDetails />
                    </CustomerProtectedRoute>
                }
            />
            <Route
                path="/profile"
                element={
                    <CustomerProtectedRoute>
                        <Profile />
                    </CustomerProtectedRoute>
                }
            />
            <Route
                path="/profile/addresses"
                element={
                    <CustomerProtectedRoute>
                        <AddressList />
                    </CustomerProtectedRoute>
                }
            />

            {/* Restaurant Owner Dashboard Routes */}
            <Route
                element={
                    <OwnerProtectedRoute>
                        <OwnerProvider>
                            <Outlet />
                        </OwnerProvider>
                    </OwnerProtectedRoute>
                }
            >
                <Route path="/owner" element={<OwnerDashboard />} />
                <Route path="/owner/orders" element={<OwnerOrders />} />
                <Route path="/owner/menu" element={<OwnerMenu />} />
                <Route path="/owner/categories" element={<OwnerCategories />} />
                <Route path="/owner/restaurant" element={<OwnerRestaurantInfo />} />
                <Route path="/owner/analytics" element={<OwnerAnalytics />} />
                <Route path="/owner/settings" element={<OwnerSettings />} />
            </Route>

            {/* QuickBite Admin Panel Routes */}
            <Route
                element={
                    <AdminProtectedRoute>
                        <Outlet />
                    </AdminProtectedRoute>
                }
            >
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/restaurants" element={<AdminRestaurants />} />
                <Route
                    path="/admin/restaurants/:restaurantId"
                    element={<AdminRestaurantDetail />}
                />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/categories" element={<AdminCategories />} />
                <Route path="/admin/foods" element={<AdminFoods />} />
                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
            </Route>

            <Route path="/access-denied" element={<AccessDenied />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    </Suspense>
);

export default AppRoutes;
