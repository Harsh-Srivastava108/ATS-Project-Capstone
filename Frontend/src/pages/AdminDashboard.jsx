import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/admin.css";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [jobs,         setJobs]         = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [jobTotal,     setJobTotal]     = useState(0);
    const [appTotal,     setAppTotal]     = useState(0);

    useEffect(() => {
        Promise.all([
            API.get("/jobs?page=0&size=100"),
            API.get("/admin/applications?page=0&size=100")
        ])
        .then(([jobsRes, appsRes]) => {
            setJobs(jobsRes.data.content);
            setJobTotal(jobsRes.data.totalElements);
            setApplications(appsRes.data.content);
            setAppTotal(appsRes.data.totalElements);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }, []);

    const pending     = applications.filter(a => a.status === "PENDING").length;
    const shortlisted = applications.filter(a => a.status === "SHORTLISTED").length;
    const rejected    = applications.filter(a => a.status === "REJECTED").length;

    return (
        <div className="admin-page">

            {/* ── Header ──────────────────────────────────────── */}
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">Recruiter Dashboard</h1>
                    <p className="admin-page-sub">Manage your job listings and applications</p>
                </div>
                <button
                    className="admin-btn-primary"
                    onClick={() => navigate("/admin/jobs/new")}
                >
                    <svg width="16" height="16" fill="none" stroke="currentColor"
                        strokeWidth="2" viewBox="0 0 24 24">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Post New Job
                </button>
            </div>

            {/* ── Stats ───────────────────────────────────────── */}
            <div className="admin-stats-grid">
                <div className="admin-stat-card" onClick={() => navigate("/admin/jobs")}>
                    <div className="admin-stat-icon admin-stat-icon-blue">
                        <svg width="20" height="20" fill="none" stroke="currentColor"
                            strokeWidth="1.5" viewBox="0 0 24 24">
                            <rect x="2" y="7" width="20" height="14" rx="2"/>
                            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                        </svg>
                    </div>
                    <div>
                        <p className="admin-stat-label">Total Jobs</p>
                        <p className="admin-stat-value">{loading ? "—" : jobTotal}</p>
                    </div>
                </div>

                <div className="admin-stat-card" onClick={() => navigate("/admin/applications")}>
                    <div className="admin-stat-icon admin-stat-icon-indigo">
                        <svg width="20" height="20" fill="none" stroke="currentColor"
                            strokeWidth="1.5" viewBox="0 0 24 24">
                            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
                        </svg>
                    </div>
                    <div>
                        <p className="admin-stat-label">Total Applications</p>
                        <p className="admin-stat-value">{loading ? "—" : appTotal}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon admin-stat-icon-amber">
                        <svg width="20" height="20" fill="none" stroke="currentColor"
                            strokeWidth="1.5" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12 6 12 12 16 14"/>
                        </svg>
                    </div>
                    <div>
                        <p className="admin-stat-label">Pending Review</p>
                        <p className="admin-stat-value admin-val-amber">{loading ? "—" : pending}</p>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon admin-stat-icon-green">
                        <svg width="20" height="20" fill="none" stroke="currentColor"
                            strokeWidth="1.5" viewBox="0 0 24 24">
                            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                            <polyline points="22 4 12 14.01 9 11.01"/>
                        </svg>
                    </div>
                    <div>
                        <p className="admin-stat-label">Shortlisted</p>
                        <p className="admin-stat-value admin-val-green">{loading ? "—" : shortlisted}</p>
                    </div>
                </div>
            </div>

            {/* ── Quick actions ────────────────────────────────── */}
            <div className="admin-quick-actions">
                <div className="admin-quick-card" onClick={() => navigate("/admin/jobs")}>
                    <svg width="22" height="22" fill="none" stroke="currentColor"
                        strokeWidth="1.5" viewBox="0 0 24 24">
                        <rect x="2" y="7" width="20" height="14" rx="2"/>
                        <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                    </svg>
                    <span>Manage Jobs</span>
                    <svg className="admin-arrow" width="14" height="14" fill="none"
                        stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M9 18l6-6-6-6"/>
                    </svg>
                </div>
                <div className="admin-quick-card" onClick={() => navigate("/admin/applications")}>
                    <svg width="22" height="22" fill="none" stroke="currentColor"
                        strokeWidth="1.5" viewBox="0 0 24 24">
                        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
                    </svg>
                    <span>Review Applications</span>
                    <svg className="admin-arrow" width="14" height="14" fill="none"
                        stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M9 18l6-6-6-6"/>
                    </svg>
                </div>
                <div className="admin-quick-card" onClick={() => navigate("/admin/jobs/new")}>
                    <svg width="22" height="22" fill="none" stroke="currentColor"
                        strokeWidth="1.5" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="16"/>
                        <line x1="8" y1="12" x2="16" y2="12"/>
                    </svg>
                    <span>Post New Job</span>
                    <svg className="admin-arrow" width="14" height="14" fill="none"
                        stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M9 18l6-6-6-6"/>
                    </svg>
                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;