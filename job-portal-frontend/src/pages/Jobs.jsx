import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../api/axios";
import JobCard from "../components/JobCard";

function Jobs() {

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchJobs = async () => {

      try {
        const response = await API.get("/jobs");
        setJobs(response.data);
        setAllJobs(response.data);

      } catch (err) {

        console.log("Jobs fetch error:", err);

        if (err.response?.status === 401) {
          navigate("/login");
        } else {
          setError("Failed to load jobs.");
        }

      } finally {
        setLoading(false);
      }
    };

    fetchJobs();

  }, [navigate]);

  // Handle search with backend endpoint
  useEffect(() => {
    const handleSearch = async () => {
      if (!searchQuery.trim()) {
        setJobs(allJobs);
        setSearching(false);
        return;
      }

      setSearching(true);
      try {
        const response = await API.get("/jobs/search", {
          params: { query: searchQuery }
        });
        setJobs(response.data);
        setError("");
      } catch (err) {
        console.log("Search error:", err);
        setError("Failed to search jobs.");
        setJobs([]);
      } finally {
        setSearching(false);
      }
    };

    const delaySearch = setTimeout(() => {
      handleSearch();
    }, 300); // Debounce search by 300ms

    return () => clearTimeout(delaySearch);
  }, [searchQuery, allJobs]);

  return (
    <div className="container mt-5">

      <h2 className="text-center mb-4">Available Jobs</h2>

      {/* Search Bar */}
      {!loading && (
        <div className="row mb-4">
          <div className="col-md-6 mx-auto">
            <div className="input-group">
              <span className="input-group-text bg-primary text-white">
                🔍
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by job title, company, location, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setSearchQuery("")}
                  type="button"
                >
                  ✕ Clear
                </button>
              )}
            </div>
            {searching && (
              <small className="text-muted d-block mt-2">🔄 Searching...</small>
            )}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Loading jobs...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="alert alert-danger text-center">
          {error}
        </div>
      )}

      {/* No Jobs */}
      {!loading && !searching && jobs.length === 0 && !searchQuery && !error && (
        <div className="alert alert-info text-center">
          No jobs available right now.
        </div>
      )}

      {/* No Search Results */}
      {!loading && !searching && searchQuery && jobs.length === 0 && !error && (
        <div className="alert alert-warning text-center">
          No jobs found matching "<strong>{searchQuery}</strong>". Try different keywords!
        </div>
      )}

      {/* Search Results Count */}
      {!loading && !searching && searchQuery && jobs.length > 0 && (
        <p className="text-muted text-center mb-3">
          Found <strong>{jobs.length}</strong> job{jobs.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Jobs List */}
      <div className="row">
        {jobs.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

    </div>
  );
}

export default Jobs;
