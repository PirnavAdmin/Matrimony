
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, Heart } from "lucide-react";
import { adminLogin } from "../../utils/adminAuth";
import "../../style/admin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const result = adminLogin(
      formData.email,
      formData.password
    );

    if (result.success) {
      navigate("/admin");
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <Heart size={30} fill="currentColor" />
        </div>

        <h1>TwoHearts Admin</h1>
        <p>Sign in to manage your matrimony platform.</p>

        {error && (
          <div className="admin-login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="admin-login-field">
            <label>Email Address</label>
            <div>
              <Mail size={18} />
              <input
                type="email"
                name="email"
                placeholder="Enter admin email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label>Password</label>
            <div>
              <Lock size={18} />
              <input
                type="password"
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="admin-login-btn">
            Login to Admin Panel
          </button>
        </form>

        <p className="admin-login-footer">
          TwoHearts Admin Management
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;
