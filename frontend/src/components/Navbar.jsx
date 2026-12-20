import {
    Menu,
    CirclePlay,
    CircleUserRound
} from "lucide-react";

import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Navbar({ onMenuClick }) {

    const {
        user,
        isAuthenticated
    } = useAuth();

    return (
        <header className="sticky top-0 z-30 h-16
                           bg-[#0f0f0f]/95 backdrop-blur-md
                           border-b border-neutral-800
                           flex items-center justify-between
                           px-4 md:px-6 gap-3">

            <div className="flex items-center gap-3 min-w-0">

                <button
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                    className="lg:hidden p-2
                               hover:bg-neutral-800 rounded-lg"
                >
                    <Menu size={24} />
                </button>

                <div className="flex items-center gap-2 lg:hidden">

                    <CirclePlay
                        size={26}
                        className="text-red-500 shrink-0"
                    />

                    <span className="font-bold">
                        FocusTube
                    </span>

                </div>

                <span className="hidden lg:block
                                 text-neutral-400 text-sm">
                    Watch. Focus. Learn.
                </span>

            </div>

            {isAuthenticated ? (

                <Link
                    to="/settings"
                    className="flex items-center gap-3 min-w-0"
                >

                    <div className="w-9 h-9 rounded-full
                                    bg-red-600 flex items-center
                                    justify-center font-bold shrink-0">

                        {user?.name?.charAt(0).toUpperCase() || "U"}

                    </div>

                    <div className="hidden sm:block min-w-0">

                        <p className="text-sm font-medium truncate max-w-40">
                            {user?.name}
                        </p>

                        <p className="text-xs text-neutral-400">
                            My Account
                        </p>

                    </div>

                </Link>

            ) : (

                <Link
                    to="/login"
                    className="flex items-center gap-2
                               hover:text-red-500 shrink-0"
                >

                    <CircleUserRound size={25} />

                    <span className="hidden sm:block text-sm">
                        Sign In
                    </span>

                </Link>

            )}

        </header>
    );
}