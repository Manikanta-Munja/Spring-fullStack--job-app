import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../api/axios";

function JobCard({ job }) {

  const navigate = useNavigate();
  const [applied, setApplied] = useState(false);
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(true);

  // Check if already applied on component mount
  useEffect(() => {
    const checkIfApplied = async () => {
      const accessToken = localStorage.getItem("accessToken");
      
      if (!accessToken) {
        setChecking(false);
        return;
      }

      try {
        const response = await API.get(`/applications/check/${job.id}`);
        setApplied(response.data);
        if (response.data) {
          setMessage("Already Applied");
        }
      } catch (error) {
        console.log("Check applied error:", error);
      } finally {
        setChecking(false);
      }
    };

    checkIfApplied();
  }, [job.id]);

  const handleApply = async () => {

    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
      navigate("/login");
      return;
    }

    try {
      await API.post(`/applications/${job.id}`);

      setApplied(true);
      setMessage("Applied Successfully!");

    } catch (error) {

  console.log("Apply error:", error);

  if (error.response?.status === 400) {
    setApplied(true);
    setMessage("Already Applied");
  } else if (error.response?.status === 401) {
    navigate("/login");
  } else {
    setMessage("Application failed");
  }
}

  };

  return (
    <div className="col-md-4 mb-4">
      <div className="card shadow-lg border-0 h-100 rounded-4">

        <div className="card-header bg-primary text-white rounded-top-4">
          <h5 className="mb-0">{job.title}</h5>
        </div>

        <div className="card-body d-flex flex-column">

          <p><strong>{job.company}</strong></p>
          <p className="text-muted">📍 {job.location}</p>
          <p>💰 ₹{job.salary}</p>

          <div className="mt-auto">

            {checking ? (
              <button className="btn btn-secondary w-100" disabled>
                Checking...
              </button>
            ) : applied ? (
              <button className="btn btn-success w-100" disabled>
                Applied ✅
              </button>
            ) : (
              <button
                className="btn btn-outline-primary w-100"
                onClick={handleApply}
              >
                Apply Now
              </button>
            )}

            {message && (
              <small className="d-block mt-2 text-center text-muted">
                {message}
              </small>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}

export default JobCard;
