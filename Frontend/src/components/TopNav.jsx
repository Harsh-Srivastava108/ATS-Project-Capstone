import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../styles/navbar.css";

const TopNav = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const token = localStorage.getItem("token");
    const user  = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin   = user.role === "ADMIN";
    const initial   = (user.name || user.email || "U")[0].toUpperCase();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const isActive = (path) => location.pathname.startsWith(path);

    return (
        <div className="topnav">
            <div className="topnav-left">
                <span className="logo">💼</span>
                <span className="brand-text">RecruitFlow</span>
            </div>

            <div className="topnav-links">
                {!token ? (
                    <>
                        <Link to="/login"    className={`topnav-link ${isActive("/login")    ? "active" : ""}`}>Login</Link>
                        <Link to="/register" className={`topnav-link ${isActive("/register") ? "active" : ""}`}>Register</Link>
                    </>
                ) : isAdmin ? (
                    <>
                        <Link to="/admin"              className={`topnav-link ${isActive("/admin") ? "active" : ""}`}>Dashboard</Link>
                        <Link to="/admin/jobs"         className={`topnav-link ${isActive("/admin/jobs") && !isActive("/admin/jobs/new") && !isActive("/admin/jobs/edit") ? "active" : ""}`}>Manage Jobs</Link>
                        <Link to="/admin/applications" className={`topnav-link ${isActive("/admin/applications") ? "active" : ""}`}>Applications</Link>
                        <Link to="/admin/jobs/new"     className={`topnav-link ${isActive("/admin/jobs/new") ? "active" : ""}`}>+ Post Job</Link>
                    </>
                ) : (
                    <>
                        <Link to="/jobs"         className={`topnav-link ${isActive("/jobs")         ? "active" : ""}`}>Browse Jobs</Link>
                        <Link to="/applications" className={`topnav-link ${isActive("/applications") ? "active" : ""}`}>My Applications</Link>
                    </>
                )}
            </div>

            {token && (
                <div className="topnav-right">
                    {isAdmin && (
                        <span className="topnav-role-badge">ADMIN</span>
                    )}
                    <div className="topnav-avatar" title={user.name || user.email}>
                        {initial}
                    </div>
                    <span className="topnav-user">{user.name || user.email}</span>
                    <button className="topnav-logout-btn" onClick={handleLogout}>Logout</button>
                </div>
            )}
        </div>
    );
};

export default TopNav;