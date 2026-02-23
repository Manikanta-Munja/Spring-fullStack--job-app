import { useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

function Register() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

 const navigate = useNavigate();

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await API.post("/auth/register", formData);

    console.log(response.data);
    alert("Registration Successful!");

    navigate("/login");   // redirect to login page
  } catch (error) {
    console.error(error.response?.data);
    alert("Registration Failed!");
  }
};


  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow-sm p-4">
            <h3 className="text-center mb-4">Create Account</h3>

            <form onSubmit={handleSubmit}>

              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

            
<div className="mb-3">
  <label className="form-label">Role</label>
  <select
    name="role"
    className="form-control"
    value={formData.role}
    onChange={handleChange}
  >
    <option value="USER">User</option>
    <option value="ADMIN">Admin</option>
  </select>
</div>

              <button type="submit" className="btn btn-primary w-100">
                Register
              </button>

            </form>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
