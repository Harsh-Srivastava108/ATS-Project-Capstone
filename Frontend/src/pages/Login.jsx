import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/auth.css";

const Login = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
        setError(""); 
    };

    const handleSubmit = async () => {
        if (!user.email || !user.password) {
            setError("Email and password are required.");
            return;
        }

        setLoading(true);
        try {
            const res = await API.post("/auth/login", user);

            
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data.user));

            navigate("/jobs");
        } catch (err) {
            const message = err.response?.data?.message || "Invalid email or password.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSubmit();
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">

                <div className="auth-header">
                    <h1 className="auth-title">Welcome Back</h1>
                    <p className="auth-subtitle">Sign in to continue</p>
                </div>

                {error && (
                    <div className="auth-banner auth-banner-error">
                        {error}
                    </div>
                )}

                <div className="auth-form">
                    <div className="auth-field">
                        <label className="auth-label">Email</label>
                        <input
                            className="auth-input"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            value={user.email}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                        />
                    </div>

                    <div className="auth-field">
                        <label className="auth-label">Password</label>
                        <input
                            className="auth-input"
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            value={user.password}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                        />
                    </div>

                    <button
                        className="auth-submit-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Signing in…" : "Login"}
                    </button>
                </div>

                <p className="auth-footer">
                    Don't have an account?{" "}
                    <span
                        className="auth-footer-link"
                        onClick={() => navigate("/register")}
                    >
                        Create one for free
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Login;