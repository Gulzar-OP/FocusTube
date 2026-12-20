import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function MainLayout() {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-dvh bg-[#0f0f0f]">

            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="lg:ml-64 min-w-0">

                <Navbar
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="min-w-0">

                    <Outlet />

                </main>

            </div>

        </div>
    );
}