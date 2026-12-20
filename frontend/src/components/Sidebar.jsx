import { NavLink, useNavigate } from "react-router-dom";

import {
    House,
    History,
    ListVideo,
    Settings,
    LogIn,
    LogOut,
    X,
    CirclePlay,
    LoaderCircle
} from "lucide-react";

import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";

const navItems = [
    {
        name: "Home",
        path: "/",
        icon: House
    },
    {
        name: "History",
        path: "/history",
        icon: History
    },
    {
        name: "Playlists",
        path: "/playlists",
        icon: ListVideo
    },
    {
        name: "Settings",
        path: "/settings",
        icon: Settings
    }
];

export default function Sidebar({ isOpen, onClose }) {

    const navigate = useNavigate();

    const {
        user,
        isAuthenticated,
        logout,
        loading
    } = useAuth();

    // Handle Logout

    const handleLogout = async () => {
        try {

            await logout();

            toast.success("Logged out successfully");

            onClose();

            navigate("/", { replace: true });

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Logout failed"
            );
        }
    };

    return (
        <>
            {/* Mobile Overlay */}

            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 bg-black/60
                               backdrop-blur-sm z-40 lg:hidden"
                />
            )}

            {/* Sidebar */}

            <aside
                className={`
                    fixed top-0 left-0 h-dvh
                    w-64 max-w-[85vw]
                    bg-[#111111]
                    border-r border-neutral-800
                    z-50 flex flex-col
                    transition-transform duration-300
                    ease-in-out

                    ${
                        isOpen
                            ? "translate-x-0"
                            : "-translate-x-full"
                    }

                    lg:translate-x-0
                `}
            >

                {/* Logo Section */}

                <div className="h-16 shrink-0
                                flex items-center
                                justify-between px-5
                                border-b border-neutral-800">

                    <NavLink
                        to="/"
                        onClick={onClose}
                        className="flex items-center gap-2"
                    >

                        <CirclePlay
                            size={32}
                            className="text-red-500 shrink-0"
                        />

                        <h1 className="text-xl font-bold
                                       tracking-tight">
                            FocusTube
                        </h1>

                    </NavLink>

                    <button
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="lg:hidden p-1.5
                                   rounded-lg
                                   text-neutral-400
                                   hover:bg-neutral-800
                                   hover:text-white"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Navigation Section */}

                <nav className="flex-1 min-h-0
                                overflow-y-auto p-3">

                    <p className="px-4 py-3 text-xs
                                  font-semibold uppercase
                                  tracking-wider
                                  text-neutral-500">

                        Menu

                    </p>

                    <div className="space-y-1.5">

                        {navItems.map((item) => (

                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                onClick={onClose}
                                className={({ isActive }) => `
                                    relative flex items-center
                                    gap-3 px-4 py-3
                                    rounded-xl
                                    transition-colors
                                    duration-200

                                    ${
                                        isActive
                                            ? "bg-red-500/10 text-red-500"
                                            : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                                    }
                                `}
                            >

                                {({ isActive }) => (

                                    <>

                                        {isActive && (
                                            <span className="absolute
                                                             left-0
                                                             top-3
                                                             bottom-3
                                                             w-1
                                                             bg-red-500
                                                             rounded-r-full"
                                            />
                                        )}

                                        <item.icon
                                            size={21}
                                            className="shrink-0"
                                        />

                                        <span className="text-sm
                                                         font-medium">
                                            {item.name}
                                        </span>

                                    </>

                                )}

                            </NavLink>

                        ))}

                    </div>

                </nav>

                {/* Bottom Section */}

                <div className="shrink-0 p-4
                                border-t border-neutral-800">

                    {isAuthenticated ? (

                        <>

                            {/* User Profile */}

                            <NavLink
                                to="/settings"
                                onClick={onClose}
                                className="flex items-center
                                           gap-3 p-3 mb-3
                                           rounded-xl
                                           bg-neutral-900
                                           border border-neutral-800
                                           hover:bg-neutral-800
                                           transition-colors"
                            >

                                {user?.avatar ? (

                                    <img
                                        src={user.avatar}
                                        alt={user.name || "User"}
                                        className="w-10 h-10
                                                   rounded-full
                                                   object-cover
                                                   shrink-0"
                                    />

                                ) : (

                                    <div className="w-10 h-10
                                                    rounded-full
                                                    bg-red-600
                                                    flex items-center
                                                    justify-center
                                                    font-bold
                                                    text-white
                                                    shrink-0">

                                        {
                                            user?.name
                                                ?.charAt(0)
                                                .toUpperCase() || "U"
                                        }

                                    </div>

                                )}

                                <div className="min-w-0 flex-1">

                                    <p className="text-sm
                                                  font-semibold
                                                  truncate">

                                        {user?.name || "User"}

                                    </p>

                                    <p className="text-xs
                                                  text-neutral-400
                                                  truncate">

                                        {user?.email}

                                    </p>

                                </div>

                            </NavLink>

                            {/* Logout Button */}

                            <button
                                onClick={handleLogout}
                                disabled={loading}
                                className="w-full flex
                                           items-center
                                           justify-center
                                           gap-2 py-3
                                           rounded-xl
                                           bg-red-500/10
                                           text-red-500
                                           hover:bg-red-500/20
                                           transition-colors
                                           disabled:opacity-50
                                           disabled:cursor-not-allowed"
                            >

                                {loading ? (

                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                    />

                                ) : (

                                    <LogOut size={18} />

                                )}

                                <span className="text-sm font-medium">

                                    {loading
                                        ? "Please wait..."
                                        : "Logout"}

                                </span>

                            </button>

                        </>

                    ) : (

                        <>

                            {/* Guest Section */}

                            <div className="mb-4">

                                <p className="text-sm font-medium">
                                    Welcome to FocusTube
                                </p>

                                <p className="text-xs
                                              text-neutral-400
                                              mt-1 leading-relaxed">

                                    Sign in to save your watch
                                    history and playlists.

                                </p>

                            </div>

                            {/* Login Button */}

                            <NavLink
                                to="/login"
                                onClick={onClose}
                                className="flex items-center
                                           justify-center gap-2
                                           bg-red-600
                                           hover:bg-red-700
                                           rounded-xl py-3
                                           transition-colors"
                            >

                                <LogIn size={18} />

                                <span className="text-sm font-medium">
                                    Sign In
                                </span>

                            </NavLink>

                            {/* Register Button */}

                            <NavLink
                                to="/register"
                                onClick={onClose}
                                className="flex items-center
                                           justify-center
                                           mt-2 py-3
                                           rounded-xl
                                           border border-neutral-800
                                           hover:bg-neutral-800
                                           text-sm font-medium
                                           transition-colors"
                            >

                                Create Account

                            </NavLink>

                        </>

                    )}

                    {/* Version */}

                    <div className="mt-5 text-center">

                        <p className="text-xs text-neutral-500">
                            FocusTube v1.0
                        </p>

                        <p className="text-[10px]
                                      text-neutral-600 mt-1">
                            Watch. Focus. Learn.
                        </p>

                    </div>

                </div>

            </aside>

        </>
    );
}