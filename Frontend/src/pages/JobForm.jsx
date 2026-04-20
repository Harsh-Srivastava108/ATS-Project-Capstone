import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "../styles/admin.css";

const JOB_TYPES = ["FULL_TIME", "PART_TIME", "REMOTE", "CONTRACT", "INTERNSHIP"];

const EMPTY_FORM = {
    title:        "",
    company:      "",
    location:     "",
    salary:       "",
    jobType:      "FULL_TIME",
    description:  "",
    requirements: "",
    deadline:     "",
};


const Field = ({ label, name, type = "text", placeholder, required, hint, value, onChange, error }) => (
    <div className="admin-field">
        <label className="admin-label">
            {label}
            {required && <span className="admin-required"> *</span>}
        </label>
        <input
            className={`admin-input ${error ? "admin-input-error" : ""}`}
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete="off"
        />
        {hint  && !error && <p className="admin-hint">{hint}</p>}
        {error &&           <p className="admin-field-error">{error}</p>}
    </div>
);

const JobForm = () => {
    const navigate    = useNavigate();
    const { id }      = useParams();
    const isEdit      = Boolean(id);

    const [form,      setForm]      = useState(EMPTY_FORM);
    const [errors,    setErrors]    = useState({});
    const [loading,   setLoading]   = useState(false);
    const [fetching,  setFetching]  = useState(isEdit);
    const [serverErr, setServerErr] = useState("");

    useEffect(() => {
        if (!isEdit) return;
        API.get(`/jobs/${id}`)
            .then(res => {
                const j = res.data;
                setForm({
                    title:        j.title        || "",
                    company:      j.company      || "",
                    location:     j.location     || "",
                    salary:       j.salary       || "",
                    jobType:      j.jobType      || "FULL_TIME",
                    description:  j.description  || "",
                    requirements: j.requirements || "",
                    deadline:     j.deadline     || "",
                });
            })
            .catch(() => setServerErr("Failed to load job details."))
            .finally(() => setFetching(false));
    }, [id, isEdit]);

    const validate = () => {
        const e = {};
        if (!form.title.trim())       e.title       = "Title is required.";
        if (!form.company.trim())     e.company     = "Company is required.";
        if (!form.location.trim())    e.location    = "Location is required.";
        if (!form.description.trim()) e.description = "Description is required.";
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev  => ({ ...prev,  [name]: value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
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
            const payload = {
                ...form,
                salary: form.salary ? Number(form.salary) : null,
            };

            if (isEdit) {
                await API.put(`/jobs/${id}`, payload);
            } else {
                await API.post("/jobs", payload);
            }

            navigate("/admin/jobs");
        } catch (err) {
            const data = err.response?.data;
            const msg  = data?.message || (typeof data === "string" ? data : null);
            setServerErr(msg || "Failed to save job. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="admin-page">
                <p className="admin-loading">Loading job…</p>
            </div>
        );
    }

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">
                        {isEdit ? "Edit Job" : "Post New Job"}
                    </h1>
                    <p className="admin-page-sub">
                        {isEdit ? "Update the job listing details" : "Fill in the details to create a new listing"}
                    </p>
                </div>
                <button
                    className="admin-btn-ghost"
                    onClick={() => navigate("/admin/jobs")}
                >
                    ← Back
                </button>
            </div>

            <div className="admin-section admin-form-card">

                {serverErr && (
                    <div className="admin-server-error">{serverErr}</div>
                )}

                {/* Row 1: title + company */}
                <div className="admin-form-row">
                    <Field label="Job Title" name="title" placeholder="e.g. Senior Frontend Developer"
                        required value={form.title} onChange={handleChange} error={errors.title} />
                    <Field label="Company" name="company" placeholder="e.g. Google"
                        required value={form.company} onChange={handleChange} error={errors.company} />
                </div>

                {/* Row 2: location + salary */}
                <div className="admin-form-row">
                    <Field label="Location" name="location" placeholder="e.g. Bangalore / Remote"
                        required value={form.location} onChange={handleChange} error={errors.location} />
                    <Field label="Salary (USD)" name="salary" type="number" placeholder="e.g. 120000"
                        hint="Annual salary in USD — leave blank to hide"
                        value={form.salary} onChange={handleChange} error={errors.salary} />
                </div>

                {/* Row 3: job type + deadline */}
                <div className="admin-form-row">
                    <div className="admin-field">
                        <label className="admin-label">Job Type <span className="admin-required">*</span></label>
                        <select className="admin-input" name="jobType"
                            value={form.jobType} onChange={handleChange}>
                            {JOB_TYPES.map(t => (
                                <option key={t} value={t}>{t.replace("_", " ")}</option>
                            ))}
                        </select>
                    </div>
                    <Field label="Application Deadline" name="deadline" type="date"
                        value={form.deadline} onChange={handleChange} error={errors.deadline} />
                </div>

                {/* Description */}
                <div className="admin-field">
                    <label className="admin-label">
                        Description <span className="admin-required">*</span>
                    </label>
                    <textarea
                        className={`admin-textarea ${errors.description ? "admin-input-error" : ""}`}
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Describe the role, responsibilities, and what the candidate will work on…"
                        rows={5}
                    />
                    {errors.description && (
                        <p className="admin-field-error">{errors.description}</p>
                    )}
                </div>

                {/* Requirements */}
                <div className="admin-field">
                    <label className="admin-label">
                        Requirements
                        <span className="admin-optional"> (optional)</span>
                    </label>
                    <textarea
                        className="admin-textarea"
                        name="requirements"
                        value={form.requirements}
                        onChange={handleChange}
                        placeholder={"5+ years React experience\nStrong TypeScript skills\nExperience with testing"}
                        rows={5}
                    />
                    <p className="admin-hint">
                        One requirement per line — each line becomes a bullet point on the job page.
                    </p>
                </div>

                {/* Footer */}
                <div className="admin-form-footer">
                    <button
                        className="admin-btn-ghost"
                        onClick={() => navigate("/admin/jobs")}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        className="admin-btn-primary"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <><span className="admin-spinner" /> Saving…</>
                        ) : (
                            isEdit ? "Save Changes" : "Post Job"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JobForm;