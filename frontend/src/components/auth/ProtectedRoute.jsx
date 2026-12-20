import {
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import useAuth from "../../hooks/useAuth";

export default function ProtectedRoute() {

    const location = useLocation();

    const {
        isAuthenticated,
        initialized
    } = useAuth();

    if (!initialized) return null;

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return <Outlet />;
}