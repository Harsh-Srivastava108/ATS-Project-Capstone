import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/navbar.css";

const Navbar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <nav className="topnav">
            <div className="topnav-left">
                <span className="logo">💼</span>
                <span className="brand-text">RecruitFlow</span>
            </div>

            <div className="topnav-links">
                <span onClick={() => navigate("/jobs")}>Browse Jobs</span>
                <span onClick={() => navigate("/applications")}>My Applications</span>
            </div>

            <div className="topnav-right">
                <div className="avatar">H</div>
                <button className="logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;