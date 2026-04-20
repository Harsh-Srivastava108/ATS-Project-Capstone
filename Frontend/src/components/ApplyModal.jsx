import { useState } from "react";
import API from "../services/api";
import "../styles/applymodal.css";


const ApplyModal = ({ job, onClose, onSuccess }) => {

    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

    const [form, setForm] = useState({
        name:       savedUser.name  || "",
        email:      savedUser.email || "",
        phone:      "",
        resumeLink: "",
        coverNote:  "",
    });

    const [errors,    setErrors]    = useState({});
    const [loading,   setLoading]   = useState(false);
    const [serverErr, setServerErr] = useState("");

    const validate = () => {
        const e = {};
        if (!form.name.trim())
            e.name = "Full name is required.";
        if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
            e.email = "A valid email address is required.";
        if (!form.phone.trim())
            e.phone = "Phone number is required.";
        if (!form.resumeLink.trim())
            e.resumeLink = "Resume link is required.";
        else if (!/^https?:\/\/.+/.test(form.resumeLink))
            e.resumeLink = "Must be a valid URL (https://...).";
        return e;
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
        setServerErr("");
    };

    const handleSubmit = async () => {
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            await API.post("/applications", {
                job:           { id: job.id },
                resumeLink:    form.resumeLink,
                applicantPhone: form.phone,
                coverNote:     form.coverNote,
            });
            onSuccess(); 
        } catch (err) {
            const data = err.response?.data;
            const msg  = data?.message || (typeof data === "string" ? data : null);
            setServerErr(msg || "Failed to submit application. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) onClose();
    };

    const Field = ({ label, name, type = "text", placeholder, required, hint }) => (
        <div className="am-field">
            <label className="am-label">
                {label}
                {required && <span className="am-required">*</span>}
            </label>
            <input
                className={`am-input ${errors[name] ? "am-input-error" : ""}`}
                type={type}
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                autoComplete="off"
            />
            {hint && !errors[name] && (
                <p className="am-hint">{hint}</p>
            )}
            {errors[name] && (
                <p className="am-field-error">{errors[name]}</p>
            )}
        </div>
    );

    return (
        <div className="am-backdrop" onClick={handleBackdropClick}>
            <div className="am-modal">

                <div className="am-header">
                    <div>
                        <h2 className="am-title">Apply for Position</h2>
                        <p className="am-subtitle">
                            {job.title}
                            <span className="am-company"> · {job.company}</span>
                        </p>
                    </div>
                    <button className="am-close-btn" onClick={onClose} aria-label="Close">
                        <svg width="18" height="18" fill="none" stroke="currentColor"
                            strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                {serverErr && (
                    <div className="am-server-error">
                        <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"/>
                        </svg>
                        {serverErr}
                    </div>
                )}

                <div className="am-body">

                    {/* Row: name + email */}
                    <div className="am-row">
                        <Field
                            label="Full Name"
                            name="name"
                            placeholder="Jane Smith"
                            required
                        />
                        <Field
                            label="Email Address"
                            name="email"
                            type="email"
                            placeholder="jane@example.com"
                            required
                        />
                    </div>

                    {/* Phone */}
                    <Field
                        label="Phone Number"
                        name="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        required
                    />

                    {/* Resume link */}
                    <Field
                        label="Resume Link"
                        name="resumeLink"
                        placeholder="https://drive.google.com/file/d/your-resume"
                        required
                        hint="Paste a Google Drive, Dropbox, or LinkedIn URL to your resume PDF."
                    />

                    {/* Cover note */}
                    <div className="am-field">
                        <label className="am-label">
                            Cover Note
                            <span className="am-optional"> (optional)</span>
                        </label>
                        <textarea
                            className="am-textarea"
                            name="coverNote"
                            value={form.coverNote}
                            onChange={handleChange}
                            placeholder="Briefly tell us why you're a great fit for this role…"
                            rows={4}
                        />
                    </div>

                </div>

                <div className="am-footer">
                    <button className="am-cancel-btn" onClick={onClose} disabled={loading}>
                        Cancel
                    </button>
                    <button
                        className="am-submit-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="am-spinner" />
                                Submitting…
                            </>
                        ) : (
                            <>
                                Submit Application
                                <svg width="16" height="16" fill="none" stroke="currentColor"
                                    strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M5 12h14M12 5l7 7-7 7"/>
                                </svg>
                            </>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ApplyModal;