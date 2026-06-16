import { Routes, Route, Navigate } from "react-router-dom";

// Route guards
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

// Public pages
import Login from "../pages/Login";
import Register from "../pages/Register";

// Protected pages
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import ChatRoom from "../pages/ChatRoom";

// Catch-all
import NotFound from "../pages/NotFound";


/**
 * AppRoutes
 * ─────────────────────────────────────────────────────
 *  /               → Login          (public only)
 *  /register       → Register       (public only)
 *  /dashboard      → Dashboard      (protected)
 *  /profile        → Profile        (protected)
 *  /chat/:roomId   → ChatRoom       (protected)
 *  *               → NotFound       (always)
 * ─────────────────────────────────────────────────────
 */
function AppRoutes() {
    return (
        <Routes>

            {/* ── Public-only routes (redirect to /dashboard if logged in) ── */}
            <Route element={<PublicRoute />}>
                <Route path="/" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Route>

            {/* ── Protected routes (redirect to /login if not logged in) ── */}
            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/chat/:roomId" element={<ChatRoom />} />

            </Route>

            {/* ── 404 catch-all ── */}
            <Route path="*" element={<NotFound />} />

        </Routes>
    );
}

export default AppRoutes;