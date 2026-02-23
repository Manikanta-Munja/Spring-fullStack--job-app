import { useState, useEffect } from "react";
import API from "../api/axios";

function AdminDashBoard() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [showAddJobForm, setShowAddJobForm] = useState(false);
  
  // Form fields for adding a job
  const [newJob, setNewJob] = useState({
    title: "",
    description: "",
    location: "",
    salary: "",
    company: ""
  });

  // Fetch all jobs on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await API.get("/jobs");
      setJobs(response.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      alert("Failed to fetch jobs");
    }
  };

  // Add Job
  const handleAddJob = async (e) => {
    e.preventDefault();
    try {
      await API.post("/jobs", newJob);
      alert("Job added successfully ✅");
      setNewJob({
        title: "",
        description: "",
        location: "",
        salary: "",
        company: ""
      });
      setShowAddJobForm(false);
      fetchJobs();
    } catch (error) {
      console.error("Error adding job:", error);
      alert("Failed to add job ❌");
    }
  };

  // Delete Job
  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }
    
    try {
      await API.delete(`/jobs/${jobId}`);
      alert("Job deleted successfully ✅");
      fetchJobs();
      if (selectedJob?.id === jobId) {
        setSelectedJob(null);
        setApplicants([]);
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      alert("Failed to delete job ❌");
    }
  };

  // View Applicants
  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    try {
      const response = await API.get(`/applications/job/${job.id}`);
      setApplicants(response.data);
    } catch (error) {
      console.error("Error fetching applicants:", error);
      alert("Failed to fetch applicants ❌");
    }
  };

  // Update Application Status
  const handleUpdateStatus = async (applicationId, newStatus) => {
    try {
      await API.put(`/applications/${applicationId}/status?status=${newStatus}`);
      alert(`Status updated to ${newStatus} ✅`);
      // Refresh applicants list
      if (selectedJob) {
        handleViewApplicants(selectedJob);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status ❌");
    }
  };

  return (
    <div className="container py-5">
      <h2 className="mb-4">Admin Dashboard</h2>

      {/* Add Job Button */}
      <div className="mb-4">
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddJobForm(!showAddJobForm)}
        >
          {showAddJobForm ? "Cancel" : "➕ Add New Job"}
        </button>
      </div>

      {/* Add Job Form */}
      {showAddJobForm && (
        <div className="card mb-4 p-4 shadow-sm">
          <h4>Add New Job</h4>
          <form onSubmit={handleAddJob}>
            <div className="mb-3">
              <label className="form-label">Job Title</label>
              <input
                type="text"
                className="form-control"
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                rows="3"
                value={newJob.description}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Company</label>
              <input
                type="text"
                className="form-control"
                value={newJob.company}
                onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-control"
                value={newJob.location}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Salary</label>
              <input
                type="text"
                className="form-control"
                value={newJob.salary}
                onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-success">
              Submit
            </button>
          </form>
        </div>
      )}

      {/* Jobs List */}
      <div className="row">
        <div className="col-md-6">
          <h4>All Jobs</h4>
          <div className="list-group">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <div>
                  <h6 className="mb-1">{job.title}</h6>
                  <small className="text-muted">{job.company} - {job.location}</small>
                </div>
                <div>
                  <button
                    className="btn btn-sm btn-info me-2"
                    onClick={() => handleViewApplicants(job)}
                  >
                    👥 View Applicants
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeleteJob(job.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Applicants List */}
        <div className="col-md-6">
          {selectedJob && (
            <>
              <h4>Applicants for: {selectedJob.title}</h4>
              {applicants.length === 0 ? (
                <p className="text-muted">No applicants yet</p>
              ) : (
                <div className="list-group">
                  {applicants.map((applicant) => (
                    <div
                      key={applicant.id}
                      className="list-group-item"
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h6 className="mb-1">📧 {applicant.applicantEmail}</h6>
                          <small className="text-muted">Applied: {new Date(applicant.appliedAt).toLocaleDateString()}</small>
                        </div>
                        <span className={`badge ${
                          applicant.status === "APPLIED" ? "bg-info" :
                          applicant.status === "SHORTLISTED" ? "bg-success" :
                          applicant.status === "REJECTED" ? "bg-danger" : "bg-secondary"
                        }`}>
                          {applicant.status}
                        </span>
                      </div>

                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-success"
                          onClick={() => handleUpdateStatus(applicant.id, "SHORTLISTED")}
                          disabled={applicant.status === "SHORTLISTED"}
                        >
                          ✅ Shortlist
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleUpdateStatus(applicant.id, "REJECTED")}
                          disabled={applicant.status === "REJECTED"}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashBoard;