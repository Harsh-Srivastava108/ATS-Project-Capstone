import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/admin.css";

const AdminJobs = () => {
    const navigate = useNavigate();
    const [jobs,    setJobs]    = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get("/jobs")
            .then(res => setJobs(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleDelete = async (id, title) => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
        try {
            await API.delete(`/jobs/${id}`);
            setJobs(prev => prev.filter(j => j.id !== id));
        } catch (err) {
            alert(err.response?.data?.message || "Delete failed.");
        }
    };

    const getBadgeClass = (jobType) => {
        switch (jobType) {
            case "FULL_TIME":  return "badge-emerald";
            case "PART_TIME":  return "badge-amber";
            case "REMOTE":     return "badge-sky";
            case "CONTRACT":   return "badge-violet";
            case "INTERNSHIP": return "badge-orange";
            default:           return "badge-emerald";
        }
    };

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">Manage Jobs</h1>
                    <p className="admin-page-sub">{jobs.length} job listing{jobs.length !== 1 ? "s" : ""}</p>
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

            <div className="admin-section">
                {loading ? (
                    <p className="admin-loading">Loading…</p>
                ) : jobs.length === 0 ? (
                    <div className="admin-empty">
                        <h3>No jobs posted yet</h3>
                        <p>Click "Post New Job" to create your first listing.</p>
                    </div>
                ) : (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Company</th>
                                    <th>Location</th>
                                    <th>Type</th>
                                    <th>Salary</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map(job => (
                                    <tr key={job.id} className="admin-table-row">
                                        <td className="admin-td-title">{job.title}</td>
                                        <td className="admin-td-muted">{job.company}</td>
                                        <td className="admin-td-muted">{job.location || "—"}</td>
                                        <td>
                                            <span className={`badge ${getBadgeClass(job.jobType)}`}>
                                                {job.jobType?.replace("_", " ") || "—"}
                                            </span>
                                        </td>
                                        <td className="admin-td-muted">
                                            {job.salary
                                                ? `$${Number(job.salary).toLocaleString()}`
                                                : "—"}
                                        </td>
                                        <td>
                                            <div className="admin-actions">
                                                <button
                                                    className="admin-btn-edit"
                                                    onClick={() => navigate(`/admin/jobs/edit/${job.id}`)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="admin-btn-delete"
                                                    onClick={() => handleDelete(job.id, job.title)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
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

export default AdminJobs;