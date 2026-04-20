import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import TopNav           from "./components/TopNav";
import AdminRoute       from "./components/AdminRoute";

import Login            from "./pages/Login";
import Register         from "./pages/Register";
import Jobs             from "./pages/Jobs";
import JobDetail        from "./pages/JobDetail";
import MyApplications   from "./pages/MyApplications";
import AdminDashboard   from "./pages/AdminDashboard";
import AdminJobs        from "./pages/AdminJobs";
import JobForm          from "./pages/JobForm";
import AdminApplications from "./pages/AdminApplications";

import "./styles/navbar.css";

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem("token");
    return token ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <TopNav />
            <Routes>
                {/* ── Public ──────────────────────────────── */}
                <Route path="/"         element={<Navigate to="/login" replace />} />
                <Route path="/login"    element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* ── Job Seeker ───────────────────────────── */}
                <Route path="/jobs"         element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
                <Route path="/jobs/:id"     element={<ProtectedRoute><JobDetail /></ProtectedRoute>} />
                <Route path="/applications" element={<ProtectedRoute><MyApplications /></ProtectedRoute>} />

                {/* ── Admin / Recruiter ────────────────────── */}
                <Route path="/admin" element={
                    <AdminRoute><AdminDashboard /></AdminRoute>
                } />
                <Route path="/admin/jobs" element={
                    <AdminRoute><AdminJobs /></AdminRoute>
                } />
                <Route path="/admin/jobs/new" element={
                    <AdminRoute><JobForm /></AdminRoute>
                } />
                <Route path="/admin/jobs/edit/:id" element={
                    <AdminRoute><JobForm /></AdminRoute>
                } />
                <Route path="/admin/applications" element={
                    <AdminRoute><AdminApplications /></AdminRoute>
                } />

                {/* ── Catch-all ────────────────────────────── */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;