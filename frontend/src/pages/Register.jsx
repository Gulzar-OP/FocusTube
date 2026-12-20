import { useNavigate, Navigate } from "react-router-dom";
import toast from "react-hot-toast";

import useAuth from "../hooks/useAuth";
import AuthForm from "../components/auth/AuthForm";

export default function Register() {

    const navigate = useNavigate();

    const {
        register,
        loading,
        isAuthenticated
    } = useAuth();

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleRegister = async (data) => {

        try {

            await register(data);

            toast.success("Account created successfully");

            navigate("/", { replace: true });

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Registration failed"
            );
        }
    };

    return (
        <AuthForm
            mode="register"
            onSubmit={handleRegister}
            loading={loading}
        />
    );
}