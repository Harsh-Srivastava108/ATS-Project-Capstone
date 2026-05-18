import React, { useEffect, useState } from "react";
import API from "../services/api";
import SearchBar from "../components/SearchBar";
import FilterChips from "../components/FilterChips";
import JobCard from "../components/JobCard";
import "../styles/jobs.css";

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [page, setPage] = useState(0);
    const [isLast, setIsLast] = useState(false);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchJobs(0, true);
    }, []);

    const fetchJobs = async (pageNum, reset = false) => {
        setLoading(true);
        try {
            const res = await API.get(`/jobs?page=${pageNum}&size=20`);
            const pageData = res.data;
            const newJobs = reset
                ? pageData.content
                : [...jobs, ...pageData.content];

            setJobs(newJobs);
            setFilteredJobs(applyLocalFilters(newJobs, search, filter));
            setPage(pageData.number);
            setIsLast(pageData.last);
            setTotalElements(pageData.totalElements);
        } catch (error) {
            console.error("Error fetching jobs:", error);
        } finally {
            setLoading(false);
        }
    };

    const applyLocalFilters = (allJobs, searchValue, filterValue) => {
        let temp = [...allJobs];

        if (searchValue) {
            temp = temp.filter(
                (job) =>
                    job.title.toLowerCase().includes(searchValue.toLowerCase()) ||
                    job.company.toLowerCase().includes(searchValue.toLowerCase()) ||
                    job.location.toLowerCase().includes(searchValue.toLowerCase())
            );
        }

        if (filterValue !== "ALL") {
            temp = temp.filter((job) => job.jobType === filterValue);
        }

        return temp;
    };

    const applyFilters = (searchValue, filterValue) => {
        setFilteredJobs(applyLocalFilters(jobs, searchValue, filterValue));
    };

    const handleSearch = (value) => {
        setSearch(value);
        applyFilters(value, filter);
    };

    const handleFilter = (type) => {
        setFilter(type);
        applyFilters(search, type);
    };

    const handleLoadMore = () => {
        fetchJobs(page + 1, false);
    };

    const handleApply = async (jobId) => {
        console.log("Applying jobId:", jobId);
        try {
            const application = {
                job: { id: jobId },
                resumeLink: "harsh_resume.pdf"
            };

            await API.post("/applications", application);
            alert("Applied Successfully");
        } catch (error) {
            console.error(error);
            console.log(error.response);
            console.log(jobs);
            alert(error.response?.data || "Application Failed");
        }
    };

    return (
        <div className="jobs-page">
            <div className="jobs-header">
                <h2>Browse Jobs</h2>
                <p>{totalElements} open positions available</p>
            </div>

            <SearchBar search={search} setSearch={handleSearch} />

            <FilterChips selected={filter} setSelected={handleFilter} />

            <div className="jobs-grid">
                {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} onApply={handleApply} />
                ))}
            </div>

            {!isLast && (
                <div style={{ textAlign: "center", padding: "24px 0" }}>
                    <button
                        className="auth-submit-btn"
                        style={{ maxWidth: 220, margin: "0 auto" }}
                        onClick={handleLoadMore}
                        disabled={loading}
                    >
                        {loading ? "Loading…" : "Load More Jobs"}
                    </button>
                </div>
            )}
        </div>
    );
};

export default Jobs;