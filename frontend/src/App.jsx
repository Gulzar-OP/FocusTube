import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import History from "./pages/History";
import Playlist from "./pages/Playlist";
import PlaylistDetails from "./pages/PlaylistDetails";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import AuthInitializer from "./components/auth/AuthInitializer";

export default function App() {

    return (
        <BrowserRouter>

            <AuthInitializer>

                <Routes>

                    <Route element={<MainLayout />}>

                        {/* Public Routes */}

                        <Route
                            index
                            element={<Home />}
                        />

                        <Route
                            path="login"
                            element={<Login />}
                        />

                        <Route
                            path="register"
                            element={<Register />}
                        />

                        <Route
                            path="settings"
                            element={<Settings />}
                        />

                        {/* Protected Routes */}

                        <Route element={<ProtectedRoute />}>

                            <Route
                                path="history"
                                element={<History />}
                            />

                            <Route
                                path="playlists"
                                element={<Playlist />}
                            />

                            <Route
                                path="playlists/:id"
                                element={<PlaylistDetails />}
                            />

                        </Route>

                        {/* Invalid Routes */}

                        <Route
                            path="*"
                            element={
                                <Navigate to="/" replace />
                            }
                        />

                    </Route>

                </Routes>

            </AuthInitializer>

            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,

                    style: {
                        background: "#262626",
                        color: "#ffffff",
                        border: "1px solid #404040"
                    }
                }}
            />

        </BrowserRouter>
    );
}