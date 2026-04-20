import { useNavigate } from "react-router-dom";
import "../styles/JobCard.css";

const JobCard = ({ job, onApply }) => {
    const navigate = useNavigate();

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
        <div
            className="job-card"
            onClick={() => navigate(`/jobs/${job.id}`)}
            style={{ cursor: "pointer" }}
        >
            {/* ── Badge + title + company ── */}
            <div className="job-card-head">
                <div className="job-card-info">
                    <span className={`badge ${getBadgeClass(job.jobType)} job-card-badge`}>
                        {job.jobType?.replace("_", " ") || "FULL TIME"}
                    </span>
                    <h3 className="job-card-title">{job.title}</h3>
                    <p className="job-card-company">{job.company}</p>
                </div>
                <div className="job-card-icon">
                    <svg width="18" height="18" fill="none" stroke="currentColor"
                        strokeWidth="1.5" viewBox="0 0 24 24">
                        <rect x="2" y="7" width="20" height="14" rx="2"/>
                        <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                    </svg>
                </div>
            </div>

            {/* ── Meta ── */}
            <div className="job-card-meta">
                {job.location && (
                    <span className="job-meta-item">
                        <svg width="12" height="12" fill="none" stroke="currentColor"
                            strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        {job.location}
                    </span>
                )}
                {job.salary && (
                    <span className="job-meta-item">
                        <svg width="12" height="12" fill="none" stroke="currentColor"
                            strokeWidth="2" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10"/>
                            <path d="M12 8v4l3 3"/>
                        </svg>
                        ${Number(job.salary).toLocaleString()}
                    </span>
                )}
            </div>

            {/* ── Description + View link ── */}
            <div className="job-card-footer">
                <p className="job-card-desc">{job.description}</p>
                <span
                    className="job-view-link"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/jobs/${job.id}`);
                    }}
                >
                    View
                    <svg width="12" height="12" fill="none" stroke="currentColor"
                        strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M9 18l6-6-6-6"/>
                    </svg>
                </span>
            </div>
        </div>
    );
};

export default JobCard;