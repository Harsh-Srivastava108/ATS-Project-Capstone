import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import ApplyModal from "../components/ApplyModal";
import "../styles/jobs.css";
import "../styles/jobdetail.css";

const JobDetail = () => {
    const { id }     = useParams();
    const navigate   = useNavigate();

    const [job,     setJob]     = useState(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState("");
    const [applied, setApplied] = useState(false);

    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        API.get(`/jobs/${id}`)
            .then(res => setJob(res.data))
            .catch(() => setError("Job not found or has been removed."))
            .finally(() => setLoading(false));
    }, [id]);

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

    if (loading) {
        return (
            <div className="jobdetail-page">
                <div className="jobdetail-skeleton">
                    <div className="skeleton skel-back" />
                    <div className="skeleton skel-header" />
                    <div className="skeleton skel-body" />
                </div>
            </div>
        );
    }

    if (error && !job) {
        return (
            <div className="jobdetail-page">
                <div className="jobdetail-not-found">
                    <div className="not-found-icon">
                        <svg width="28" height="28" fill="none" stroke="currentColor"
                            strokeWidth="1.5" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10"/>
                            <path d="M15 9l-6 6M9 9l6 6"/>
                        </svg>
                    </div>
                    <h3>Job not found</h3>
                    <p>{error}</p>
                    <button className="jobdetail-back-btn" onClick={() => navigate("/jobs")}>
                        ← Back to listings
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* ── Apply Modal — rendered outside main flow so it overlays everything ── */}
            {showModal && (
                <ApplyModal
                    job={job}
                    onClose={() => setShowModal(false)}
                    onSuccess={() => {
                        setShowModal(false);
                        setApplied(true);
                    }}
                />
            )}

            <div className="jobdetail-page">

                {/* ── Back button ─────────────────────────────── */}
                <button className="jobdetail-back-btn" onClick={() => navigate("/jobs")}>
                    <svg width="16" height="16" fill="none" stroke="currentColor"
                        strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M15 18l-6-6 6-6"/>
                    </svg>
                    Back to listings
                </button>

                {/* ── Header card ──────────────────────────────── */}
                <div className="jobdetail-header-card">
                    <div className="jobdetail-header-top">
                        <div className="jobdetail-header-info">
                            <span className={`badge ${getBadgeClass(job.jobType)} jobdetail-badge`}>
                                {job.jobType?.replace("_", " ") || "FULL TIME"}
                            </span>
                            <h1 className="jobdetail-title">{job.title}</h1>
                            <p className="jobdetail-company">{job.company}</p>
                        </div>
                        <div className="jobdetail-company-icon">
                            <svg width="28" height="28" fill="none" stroke="currentColor"
                                strokeWidth="1.5" viewBox="0 0 24 24">
                                <rect x="2" y="7" width="20" height="14" rx="2"/>
                                <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                            </svg>
                        </div>
                    </div>

                    <div className="jobdetail-meta">
                        {job.location && (
                            <span className="jobdetail-meta-item">
                                <svg width="14" height="14" fill="none" stroke="currentColor"
                                    strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                                    <circle cx="12" cy="10" r="3"/>
                                </svg>
                                {job.location}
                            </span>
                        )}
                        {job.salary && (
                            <span className="jobdetail-meta-item">
                                <svg width="14" height="14" fill="none" stroke="currentColor"
                                    strokeWidth="2" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10"/>
                                    <path d="M12 8v4l3 3"/>
                                </svg>
                                ${Number(job.salary).toLocaleString()} / year
                            </span>
                        )}
                        {job.deadline && (
                            <span className="jobdetail-meta-item">
                                <svg width="14" height="14" fill="none" stroke="currentColor"
                                    strokeWidth="2" viewBox="0 0 24 24">
                                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                                    <line x1="16" y1="2" x2="16" y2="6"/>
                                    <line x1="8"  y1="2" x2="8"  y2="6"/>
                                    <line x1="3"  y1="10" x2="21" y2="10"/>
                                </svg>
                                Deadline: {job.deadline}
                            </span>
                        )}
                    </div>
                </div>

                {/* ── Description ──────────────────────────────── */}
                {job.description && (
                    <div className="jobdetail-section-card">
                        <h2 className="jobdetail-section-title">Job description</h2>
                        <p className="jobdetail-section-body">{job.description}</p>
                    </div>
                )}

                {/* ── Requirements ─────────────────────────────── */}
                {job.requirements && (
                    <div className="jobdetail-section-card">
                        <h2 className="jobdetail-section-title">Requirements</h2>
                        <div className="jobdetail-requirements">
                            {job.requirements.split("\n").map((line, i) =>
                                line.trim() ? (
                                    <p key={i} className="jobdetail-req-line">• {line.trim()}</p>
                                ) : null
                            )}
                        </div>
                    </div>
                )}

                {/* ── Apply / Success ───────────────────────────── */}
                {applied ? (
                    <div className="jobdetail-success-banner">
                        <div className="jobdetail-success-icon">
                            <svg width="20" height="20" fill="none" stroke="currentColor"
                                strokeWidth="2.5" viewBox="0 0 24 24">
                                <path d="M20 6L9 17l-5-5"/>
                            </svg>
                        </div>
                        <div>
                            <p className="jobdetail-success-title">Application submitted!</p>
                            <p className="jobdetail-success-sub">
                                We'll review it and get back to you soon.
                            </p>
                        </div>
                        <button
                            className="jobdetail-view-apps-btn"
                            onClick={() => navigate("/applications")}
                        >
                            View applications →
                        </button>
                    </div>
                ) : (
                    <button
                        className="jobdetail-apply-btn"
                        onClick={() => setShowModal(true)}
                    >
                        Apply for this Position
                    </button>
                )}

            </div>
        </>
    );
};

export default JobDetail;