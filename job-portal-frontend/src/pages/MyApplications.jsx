import { useEffect, useState } from "react";
import API from "../api/axios";

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await API.get("/applications/my");
        setApplications(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  return (
    <div className="container mt-5">
      <h2 className="mb-4">My Applications</h2>

      {loading ? (
        <div className="text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Loading applications...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="alert alert-info">
          📭 No applications yet. Start applying to jobs!
        </div>
      ) : (
        <div className="row">
          {applications.map((app) => (
            <div key={app.id} className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title mb-0">{app.job.title}</h5>
                    <span className={`badge ${
                      app.status === "APPLIED" ? "bg-info" :
                      app.status === "SHORTLISTED" ? "bg-success" :
                      app.status === "REJECTED" ? "bg-danger" : "bg-secondary"
                    }`}>
                      {app.status}
                    </span>
                  </div>
                  
                  <p className="text-muted mb-2">
                    <strong>Company:</strong> {app.job.company}
                  </p>
                  <p className="text-muted mb-2">
                    <strong>Location:</strong> {app.job.location}
                  </p>
                  <p className="text-muted mb-2">
                    <strong>Salary:</strong> ₹{app.job.salary}
                  </p>
                  <p className="text-muted mb-0">
                    <small>📅 Applied: {new Date(app.appliedAt).toLocaleDateString()} at {new Date(app.appliedAt).toLocaleTimeString()}</small>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;