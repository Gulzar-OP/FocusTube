import { useState } from "react";

import {
    CirclePlay,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    LoaderCircle
} from "lucide-react";

import { Link } from "react-router-dom";

export default function AuthForm({
    mode = "login",
    onSubmit,
    loading
}) {

    const isRegister = mode === "register";

    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isRegister) {
            onSubmit(form);
        } else {
            onSubmit({
                email: form.email,
                password: form.password
            });
        }
    };

    const inputClass = `
        w-full min-w-0 bg-transparent
        outline-none py-3.5 text-sm
    `;

    const fieldClass = `
        flex items-center gap-3 px-4
        bg-neutral-900 border border-neutral-800
        rounded-xl focus-within:border-red-500
        transition-colors
    `;

    return (
        <div className="min-h-[calc(100dvh-64px)]
                        flex items-center justify-center p-4">

            <div className="w-full max-w-md
                            bg-[#151515] border
                            border-neutral-800
                            rounded-2xl p-6 sm:p-8">

                <div className="text-center mb-8">

                    <CirclePlay
                        size={48}
                        className="text-red-500 mx-auto mb-4"
                    />

                    <h1 className="text-2xl font-bold">

                        {isRegister
                            ? "Create Account"
                            : "Welcome Back"}

                    </h1>

                    <p className="text-sm text-neutral-400 mt-2">

                        {isRegister
                            ? "Start your focused journey"
                            : "Sign in to your FocusTube account"}

                    </p>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    {isRegister && (

                        <div>

                            <label
                                htmlFor="name"
                                className="text-sm block mb-2"
                            >
                                Full Name
                            </label>

                            <div className={fieldClass}>

                                <User
                                    size={19}
                                    className="text-neutral-400 shrink-0"
                                />

                                <input
                                    id="name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    className={inputClass}
                                    autoComplete="name"
                                    maxLength={80}
                                    required
                                />

                            </div>

                        </div>

                    )}

                    <div>

                        <label
                            htmlFor="email"
                            className="text-sm block mb-2"
                        >
                            Email Address
                        </label>

                        <div className={fieldClass}>

                            <Mail
                                size={19}
                                className="text-neutral-400 shrink-0"
                            />

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className={inputClass}
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

                    <div>

                        <label
                            htmlFor="password"
                            className="text-sm block mb-2"
                        >
                            Password
                        </label>

                        <div className={fieldClass}>

                            <Lock
                                size={19}
                                className="text-neutral-400 shrink-0"
                            />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter password"
                                className={inputClass}
                                autoComplete={
                                    isRegister
                                        ? "new-password"
                                        : "current-password"
                                }
                                minLength={isRegister ? 8 : undefined}
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                className="text-neutral-400 shrink-0"
                            >

                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}

                            </button>

                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl
                                   bg-red-600 hover:bg-red-700
                                   font-semibold flex items-center
                                   justify-center gap-2
                                   disabled:opacity-50"
                    >

                        {loading && (
                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />
                        )}

                        {loading
                            ? "Please wait..."
                            : isRegister
                                ? "Create Account"
                                : "Sign In"}

                    </button>

                </form>

                <p className="text-center text-sm
                              text-neutral-400 mt-6">

                    {isRegister
                        ? "Already have an account?"
                        : "Don't have an account?"}

                    <Link
                        to={isRegister ? "/login" : "/register"}
                        className="text-red-500 ml-1 font-medium"
                    >

                        {isRegister ? "Sign In" : "Register"}

                    </Link>

                </p>

            </div>

        </div>
    );
}