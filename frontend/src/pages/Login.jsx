import {
    useNavigate,
    useLocation,
    Navigate
} from "react-router-dom";

import toast from "react-hot-toast";

import useAuth from "../hooks/useAuth";
import AuthForm from "../components/auth/AuthForm";

export default function Login() {

    const navigate = useNavigate();
    const location = useLocation();

    const {
        login,
        loading,
        isAuthenticated
    } = useAuth();
    const from = location.state?.from;
    const redirectTo = from
    ? `${from.pathname}${from.search || ""}`
    : "/";

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleLogin = async (data) => {

        try {

            await login(data);

            toast.success("Login successful");

            navigate(redirectTo, { replace: true });

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Login failed"
            );
        }
    };

    return (
        <AuthForm
            mode="login"
            onSubmit={handleLogin}
            loading={loading}
        />
    );
}