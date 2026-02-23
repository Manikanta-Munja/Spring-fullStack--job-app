import { useEffect, useState } from "react";
import API from "../api/axios";
import JobCard from "../components/JobCard";

function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
 
  // Fetch all jobs on component mount
  useEffect(() => {
    const fetchAllJobs = async () => {
      try {
        const response = await API.get("/jobs");
        setAllJobs(response.data);
        setJobs(response.data);
        setError("");
      } catch (err) {
        console.log("Error loading jobs:", err);
        setError("Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchAllJobs();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Combine job title and location into single search query
    const query = [searchQuery, location].filter(Boolean).join(" ");
    
    if (!query.trim()) {
      setError("Please enter a job title or location");
      return;
    }

    setSearching(true);
    setError("");
    try {
      const response = await API.get("/jobs/search", {
        params: { query: query }
      });
      setJobs(response.data);
      setSearched(true);
    } catch (err) {
      console.log("Search error:", err);
      setError("Failed to search jobs");
      setJobs([]);
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setLocation("");
    setJobs(allJobs);
    setSearched(false);
    setError("");
  };

  return (
    <div>
      <div className="bg-light py-5">
        <div className="container text-center">
          <h1 className="display-4 fw-bold">Find Your Dream Job</h1>
          <p className="lead mt-3">
            Browse thousands of opportunities and apply instantly.
          </p>

          <form onSubmit={handleSearch}>
            <div className="row justify-content-center mt-4">
              <div className="col-md-4">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Job Title"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <button type="submit" className="btn btn-primary w-100">
                  Search
                </button>
              </div>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="alert alert-danger mt-4 mx-auto" style={{ maxWidth: "600px" }}>
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Jobs Section */}
      <div className="container py-5">
        {/* Loading */}
        {loading && (
          <div className="text-center">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2">Loading jobs...</p>
          </div>
        )}

        {/* Searching */}
        {searching && (
          <div className="text-center">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2">Searching jobs...</p>
          </div>
        )}

        {/* Search Results */}
        {!loading && searched && !searching && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3>
                {jobs.length > 0 
                  ? `Found ${jobs.length} job${jobs.length !== 1 ? 's' : ''}` 
                  : "No jobs found"}
              </h3>
              <button 
                className="btn btn-outline-secondary"
                onClick={handleClearSearch}
              >
                Show All Jobs
              </button>
            </div>

            {jobs.length === 0 && (
              <div className="alert alert-info mx-auto mt-3" style={{ maxWidth: "600px" }}>
                No jobs found matching "{searchQuery}{location ? ` in ${location}` : ''}". 
                Try different keywords!
              </div>
            )}
          </div>
        )}

        {/* All Jobs or No Results */}
        {!loading && !searching && (
          <div>
            {!searched && (
              <h3 className="mb-4">
                Available Jobs ({jobs.length})
              </h3>
            )}

            {jobs.length > 0 ? (
              <div className="row">
                {jobs.map(job => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              !searched && (
                <div className="alert alert-info text-center">
                  No jobs available right now. Check back soon!
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
