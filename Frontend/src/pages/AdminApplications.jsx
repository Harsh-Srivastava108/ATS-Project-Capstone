import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/admin.css";

const STATUSES = ["PENDING", "REVIEWED", "SHORTLISTED", "REJECTED"];

const STATUS_CLASSES = {
    PENDING:     "badge-amber",
    REVIEWED:    "badge-sky",
    SHORTLISTED: "badge-violet",
    REJECTED:    "badge-danger",
};

const AdminApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [updating,     setUpdating]     = useState(null); 
    const [page,         setPage]         = useState(0);
    const [isLast,       setIsLast]       = useState(false);
    const [totalElements, setTotalElements] = useState(0);
    const [loadingMore,  setLoadingMore]  = useState(false);

    useEffect(() => {
        fetchApplications(0, true);
    }, []);

    const fetchApplications = async (pageNum, reset = false) => {
        if (reset) setLoading(true);
        else setLoadingMore(true);

        try {
            const res = await API.get(`/admin/applications?page=${pageNum}&size=20`);
            const pageData = res.data;
            const newApps = reset
                ? pageData.content
                : [...applications, ...pageData.content];

            setApplications(newApps);
            setPage(pageData.number);
            setIsLast(pageData.last);
            setTotalElements(pageData.totalElements);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    const handleStatusChange = async (appId, newStatus) => {
        setUpdating(appId);
        try {
            await API.put(`/admin/applications/${appId}/status`, { status: newStatus });
            setApplications(prev =>
                prev.map(a => a.id === appId ? { ...a, status: newStatus } : a)
            );
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update status.");
        } finally {
            setUpdating(null);
        }
    };

    const total       = totalElements;
    const pending     = applications.filter(a => a.status === "PENDING").length;
    const shortlisted = applications.filter(a => a.status === "SHORTLISTED").length;
    const rejected    = applications.filter(a => a.status === "REJECTED").length;

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">All Applications</h1>
                    <p className="admin-page-sub">
                        {total} application{total !== 1 ? "s" : ""} received
                    </p>
                </div>
            </div>

            {/* ── Stats ─────────────────────────────────────── */}
            <div className="admin-mini-stats">
                <div className="admin-mini-stat">
                    <span className="admin-mini-label">Total</span>
                    <span className="admin-mini-val">{total}</span>
                </div>
                <div className="admin-mini-stat">
                    <span className="admin-mini-label">Pending</span>
                    <span className="admin-mini-val admin-val-amber">{pending}</span>
                </div>
                <div className="admin-mini-stat">
                    <span className="admin-mini-label">Shortlisted</span>
                    <span className="admin-mini-val admin-val-green">{shortlisted}</span>
                </div>
                <div className="admin-mini-stat">
                    <span className="admin-mini-label">Rejected</span>
                    <span className="admin-mini-val admin-val-red">{rejected}</span>
                </div>
            </div>

            {/* ── Table ─────────────────────────────────────── */}
            <div className="admin-section">
                {loading ? (
                    <p className="admin-loading">Loading applications…</p>
                ) : applications.length === 0 ? (
                    <div className="admin-empty">
                        <h3>No applications yet</h3>
                        <p>Applications will appear here once candidates apply.</p>
                    </div>
                ) : (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Applicant</th>
                                    <th>Job</th>
                                    <th>Phone</th>
                                    <th>Resume</th>
                                    <th>Cover Note</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map(app => (
                                    <tr key={app.id} className="admin-table-row">

                                        {/* Applicant */}
                                        <td>
                                            <div className="admin-applicant">
                                                <div className="admin-avatar">
                                                    {(app.user?.name || app.user?.email || "?")[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="admin-td-title">
                                                        {app.user?.name || "—"}
                                                    </div>
                                                    <div className="admin-td-muted">
                                                        {app.user?.email || ""}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Job */}
                                        <td>
                                            <div className="admin-td-title">{app.job?.title || "—"}</div>
                                            <div className="admin-td-muted">{app.job?.company || ""}</div>
                                        </td>

                                        {/* Phone */}
                                        <td className="admin-td-muted">
                                            {app.applicantPhone || "—"}
                                        </td>

                                        {/* Resume */}
                                        <td>
                                            {app.resumeLink ? (
                                                <a
                                                    href={app.resumeLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="admin-resume-link"
                                                >
                                                    View →
                                                </a>
                                            ) : "—"}
                                        </td>

                                        {/* Cover note */}
                                        <td className="admin-td-muted admin-td-note">
                                            {app.coverNote
                                                ? app.coverNote.length > 60
                                                    ? app.coverNote.slice(0, 60) + "…"
                                                    : app.coverNote
                                                : "—"}
                                        </td>

                                        {/* Status dropdown */}
                                        <td>
                                            <select
                                                className={`admin-status-select status-${app.status}`}
                                                value={app.status}
                                                disabled={updating === app.id}
                                                onChange={e => handleStatusChange(app.id, e.target.value)}
                                            >
                                                {STATUSES.map(s => (
                                                    <option key={s} value={s}>{s}</option>
                                                ))}
                                            </select>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {!isLast && (
                            <div style={{ textAlign: "center", padding: "24px 0" }}>
                                <button
                                    className="admin-btn-primary"
                                    style={{ margin: "0 auto" }}
                                    onClick={() => fetchApplications(page + 1, false)}
                                    disabled={loadingMore}
                                >
                                    {loadingMore ? "Loading…" : "Load More Applications"}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminApplications;