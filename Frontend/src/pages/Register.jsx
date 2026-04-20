import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/auth.css";

const Register = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState({
        name: "",
        email: "",
        password: "",
        role: "USER"
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async () => {
        if (!user.name || !user.email || !user.password) {
            setError("All fields are required.");
            return;
        }
        if (user.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setLoading(true);
        try {
            await API.post("/auth/register", user);
            navigate("/login", { state: { registered: true } });
        } catch (err) {
            
            const data = err.response?.data;
            if (typeof data === "string") {
                setError(data);
            } else if (data?.message) {
                setError(data.message);
            } else if (typeof data === "object") {
                setError(Object.values(data)[0]);
            } else {
                setError("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">

                <div className="auth-header">
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join and start applying to jobs</p>
                </div>

                {error && (
                    <div className="auth-banner auth-banner-error">
                        {error}
                    </div>
                )}

                <div className="auth-form">
                    <div className="auth-field">
                        <label className="auth-label">Full Name</label>
                        <input
                            className="auth-input"
                            name="name"
                            placeholder="Jane Smith"
                            value={user.name}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="auth-field">
                        <label className="auth-label">Email</label>
                        <input
                            className="auth-input"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            value={user.email}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="auth-field">
                        <label className="auth-label">Password</label>
                        <input
                            className="auth-input"
                            type="password"
                            name="password"
                            placeholder="Min. 6 characters"
                            value={user.password}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="auth-field">
                        <label className="auth-label">Role</label>
                        <select
                            className="auth-input"
                            name="role"
                            value={user.role}
                            onChange={handleChange}
                        >
                            <option value="USER">Job Seeker</option>
                            <option value="ADMIN">Recruiter</option>
                        </select>
                    </div>

                    <button
                        className="auth-submit-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Creating account…" : "Create Account"}
                    </button>
                </div>

                <p className="auth-footer">
                    Already have an account?{" "}
                    <span
                        className="auth-footer-link"
                        onClick={() => navigate("/login")}
                    >
                        Sign in
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Register;