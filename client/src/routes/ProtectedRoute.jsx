import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Loader from "../components/common/Loader";

export const CustomerProtectedRoute = ({ children }) => {
    const { isAuthenticated, isCustomer, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Loader fullScreen label="Verifying your session..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (!isCustomer) {
        return <Navigate to="/access-denied" replace />;
    }

    return children;
};

export const OwnerProtectedRoute = ({ children }) => {
    const { isAuthenticated, isOwner, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Loader fullScreen label="Verifying restaurant partner session..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/owner/login" replace state={{ from: location }} />;
    }

    if (!isOwner) {
        return <Navigate to="/access-denied" replace />;
    }

    return children;
};

export const AdminProtectedRoute = ({ children }) => {
    const { isAuthenticated, isAdmin, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Loader fullScreen label="Verifying administrator session..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/admin/login" replace state={{ from: location }} />;
    }

    if (!isAdmin) {
        return <Navigate to="/access-denied" replace />;
    }

    return children;
};

export const PublicOnlyRoute = ({ children, portal = "customer" }) => {
    const { isAuthenticated, isCustomer, isOwner, isAdmin, loading } = useAuth();

    if (loading) {
        return <Loader fullScreen label="Checking authentication..." />;
    }

    if (isAuthenticated) {
        if (portal === "owner") {
            return <Navigate to={isOwner ? "/owner" : "/access-denied"} replace />;
        }
        if (portal === "admin") {
            return <Navigate to={isAdmin ? "/admin" : "/access-denied"} replace />;
        }
        if (isCustomer) return <Navigate to="/" replace />;
        if (isOwner) return <Navigate to="/owner" replace />;
        if (isAdmin) return <Navigate to="/admin" replace />;
        return <Navigate to="/access-denied" replace />;
    }

    return children;
};
