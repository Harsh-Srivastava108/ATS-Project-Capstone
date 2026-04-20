import React, { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/applications.css";

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [error,        setError]        = useState("");

    useEffect(() => { fetchApplications(); }, []);

    const fetchApplications = async () => {
        try {
            const res = await API.get("/applications/my");
            setApplications(res.data);
        } catch (err) {
            setError("Could not load applications. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async (id) => {
        if (!window.confirm("Withdraw this application?")) return;
        try {
            await API.delete(`/applications/${id}`);
            setApplications(prev => prev.filter(a => a.id !== id));
        } catch (err) {
            alert(err.response?.data?.message || "Withdraw failed.");
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "PENDING":     return "warning";
            case "SHORTLISTED": return "violet";
            case "REJECTED":    return "danger";
            case "REVIEWED":    return "info";
            default:            return "warning";
        }
    };

    const total       = applications.length;
    const pending     = applications.filter(a => a.status === "PENDING").length;
    const shortlisted = applications.filter(a => a.status === "SHORTLISTED").length;
    const rejected    = applications.filter(a => a.status === "REJECTED").length;

    return (
        <div className="applications-page">

            {/* ── Header ──────────────────────────────────────── */}
            <div className="applications-header">
                <h1>My Applications</h1>
                <p>Tracking {total} application{total !== 1 ? "s" : ""}</p>
            </div>

            {/* ── Stats ───────────────────────────────────────── */}
            <div className="stats-grid">
                <div className="stat-card stat-card-accent">
                    <p className="stat-label">Total</p>
                    <p className="stat-value">{total}</p>
                </div>
                <div className="stat-card stat-card-warning">
                    <p className="stat-label">Pending</p>
                    <p className="stat-value">{pending}</p>
                </div>
                <div className="stat-card stat-card-success">
                    <p className="stat-label">Shortlisted</p>
                    <p className="stat-value">{shortlisted}</p>
                </div>
                <div className="stat-card stat-card-danger">
                    <p className="stat-label">Rejected</p>
                    <p className="stat-value">{rejected}</p>
                </div>
            </div>

            {/* ── Table ───────────────────────────────────────── */}
            <div className="applications-section">
                <div className="applications-section-head">
                    <h2>Applications</h2>
                </div>

                {loading ? (
                    <p style={{ padding: "28px", color: "var(--text-muted, #64748b)" }}>
                        Loading…
                    </p>
                ) : error ? (
                    <p style={{ padding: "28px", color: "var(--danger, #f43f5e)" }}>
                        {error}
                    </p>
                ) : applications.length === 0 ? (
                    <div className="applications-empty">
                        <h3>No applications yet</h3>
                        <p>Browse jobs and hit Apply to get started.</p>
                    </div>
                ) : (
                    <div className="app-table-wrap">
                        <table className="app-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Role</th>
                                    <th>Phone</th>
                                    <th>Resume</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map((app) => (
                                    <tr className="app-table-row" key={app.id}>

                                        {/* Company */}
                                        <td>
                                            <div className="app-table-company">
                                                <div className="app-company-icon">
                                                    <svg width="16" height="16" fill="none"
                                                        stroke="currentColor" strokeWidth="1.5"
                                                        viewBox="0 0 24 24">
                                                        <rect x="2" y="7" width="20" height="14" rx="2"/>
                                                        <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div className="app-company-name">
                                                        {app.job?.company ?? "—"}
                                                    </div>
                                                    <div className="app-company-loc">
                                                        {app.job?.location ?? ""}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Role */}
                                        <td className="app-table-title">
                                            {app.job?.title ?? "—"}
                                        </td>

                                        {/* Phone — new field */}
                                        <td className="app-table-date">
                                            {app.applicantPhone || "—"}
                                        </td>

                                        {/* Resume link — new field */}
                                        <td>
                                            {app.resumeLink ? (
                                                <a
                                                    href={app.resumeLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{
                                                        fontSize: "12px",
                                                        color: "#818cf8",
                                                        textDecoration: "none",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px"
                                                    }}
                                                >
                                                    View
                                                    <svg width="11" height="11" fill="none"
                                                        stroke="currentColor" strokeWidth="2"
                                                        viewBox="0 0 24 24">
                                                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                                                        <path d="M15 3h6v6"/>
                                                        <path d="M10 14L21 3"/>
                                                    </svg>
                                                </a>
                                            ) : "—"}
                                        </td>

                                        {/* Status */}
                                        <td>
                                            <span className={`badge badge-${getStatusClass(app.status)}`}>
                                                {app.status}
                                            </span>
                                        </td>

                                        {/* Withdraw */}
                                        <td>
                                            <button
                                                className="app-withdraw-btn"
                                                onClick={() => handleWithdraw(app.id)}
                                            >
                                                Withdraw
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyApplications;