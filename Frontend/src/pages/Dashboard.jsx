import React, { useEffect, useState } from "react";
import API from "../services/api";

import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import FilterChips from "../components/FilterChips";
import JobCard from "../components/JobCard";

import "../styles/dashboard.css";

const Dashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await API.get("/jobs");
            setJobs(res.data);
            setFilteredJobs(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSearch = (value) => {
        setSearch(value);
        applyFilters(value, filter);
    };

    const handleFilter = (type) => {
        setFilter(type);
        applyFilters(search, type);
    };

    const applyFilters = (searchValue, filterValue) => {
        let temp = [...jobs];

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

        setFilteredJobs(temp);
    };

    const handleApply = async (jobId) => {
        console.log("Applying jobId:", jobId);
        try {
            await API.post("/applications", {
                job: { id: jobId },
                resumeLink: "harsh_resume.pdf"
            });

            alert("Applied Successfully");
        } catch (error) {
            alert("Application Failed");
        }
    };

    return (
        <>
            

            <div className="dashboard">
                <div className="dashboard-header">
                    <h2>Browse Jobs</h2>
                    <p>{filteredJobs.length} open positions available</p>
                </div>

                <SearchBar search={search} setSearch={handleSearch} />

                <FilterChips selected={filter} setSelected={handleFilter} />

                <div className="job-grid">
                    {filteredJobs.map((job) => (
                        <JobCard
                            key={job.id}
                            job={job}
                            onApply={handleApply}
                        />
                    ))}
                </div>
            </div>
        </>
    );
};

export default Dashboard;