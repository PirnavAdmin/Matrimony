import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  User,
  Mail,
  Lock,
  Phone,
  Crown,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import MembershipPlanSelector from "../components/admin/MembershipPlanSelector";
import api from "../api/api";

function Register() {
  const navigate = useNavigate();

  // Membership Plan
  const [membershipPlan, setMembershipPlan] = useState("bronze");

  // Form Data
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registrationStep, setRegistrationStep] = useState(0);

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateDetails = () => {
    if (Object.values(formData).some((value) => !value.trim())) {
      setError("Please fill all fields");
      return false;
    }

    if (formData.fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters");
      return false;
    }

    // Backend RegisterRequestDto rule ki match chestunnam (min 8 chars, 1 letter + 1 digit)
    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return false;
    }

    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(formData.password)) {
      setError("Password must contain at least one letter and one digit");
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit phone number");
      return false;
    }

    setError("");
    return true;
  };

  const continueToMembership = (e) => {
    e.preventDefault();
    if (validateDetails()) setRegistrationStep(2);
  };

  // Handle Registration (Real API Call)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateDetails()) {
      setRegistrationStep(1);
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Backend RegisterRequestDto ki match ayye 4 fields matrame pampistunnam
      const response = await api.post("/auth/register", {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      const data = response.data;
      let token = data.token;

      // Register response lo token lekapothe, automatic ga login call chesi token teeskuntam
      if (!token) {
        const loginRes = await api.post("/auth/login", {
          email: formData.email.trim(),
          password: formData.password,
        });
        token = loginRes.data.token;
      }

      if (token) {
        localStorage.setItem("token", token);
      }

      // Frontend lo migatha pages kosam extra fields save chesi unchutunnam
      const userData = {
        ...(data.user || data),
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        membershipPlan: membershipPlan,
      };

      localStorage.setItem("twoheartsUser", JSON.stringify(userData));

      navigate("/create-profile");
    } catch (err) {
      // Backend 409 (email already exists) or 400 (validation error) message chupistundi
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors &&
          Object.values(err.response.data.errors).flat().join(" ")) ||
        "Registration failed. Please try again.";
      setError(msg);
      setRegistrationStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* Header */}
      <div className="register-header">

        <Link to="/" className="register-logo">
          <Heart fill="#e84c78" color="#e84c78" />
          TwoHearts
        </Link>

        <p>
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

      </div>

      {/* Registration Container */}
      <div className="register-container">

        {registrationStep === 0 ? (
          <section className="wedding-invitation-card" aria-label="TwoHearts invitation">
            <div className="invitation-ornament"><Heart size={22} fill="currentColor" /><span>With love, TwoHearts</span><Heart size={22} fill="currentColor" /></div>
            <Sparkles className="invitation-sparkle invitation-sparkle-left" size={20} />
            <Sparkles className="invitation-sparkle invitation-sparkle-right" size={20} />
            <p className="invitation-eyebrow">A beautiful beginning awaits</p>
            <h1>Two hearts.<br /><em>One journey.</em></h1>
            <p className="invitation-copy">Your story starts with a simple hello. Open your invitation and take the first step toward finding your life partner.</p>
            <button type="button" className="invitation-open-button" onClick={() => setRegistrationStep(1)}>Open your invitation <ArrowRight size={18} /></button>
            <div className="invitation-footer">YOUR STORY STARTS HERE</div>
          </section>
        ) : (
        <div key={registrationStep} className={`registration-step-card ${registrationStep === 1 ? "step-enter-left" : "step-enter-right"}`}>
        <div className="register-heading">
          <span className="registration-step-label">YOUR TWOHEARTS INVITATION · STEP {registrationStep} OF 2</span>
          <h1>{registrationStep === 1 ? "Your details" : "Choose your journey"}</h1>
          <p>{registrationStep === 1 ? "Tell us a little about yourself to begin." : "Choose the membership that feels right for your journey."}</p>
        </div>

        <form onSubmit={registrationStep === 1 ? continueToMembership : handleSubmit}>

          {/* Personal Details */}
          {registrationStep === 1 && <div className="register-grid">

            <div className="form-group">
              <label>Full Name</label>

              <div className="input-box">
                <User size={19} />

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>

              <div className="input-box">
                <Mail size={19} />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Phone Number</label>

              <div className="input-box">
                <Phone size={19} />

                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Gender</label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type="password"
                  name="password"
                  placeholder="Min 8 chars (letter + number)"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Confirm Password</label>

              <div className="input-box">
                <Lock size={19} />

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

          </div>}

          {/* Membership Selection */}
          {registrationStep === 2 && <div className="membership-registration">

            <div className="membership-heading">
              <Crown size={24} color="#e84c78" />

              <h2>Choose Your Membership Plan</h2>
            </div>

            <p>
              Select a membership plan to enjoy TwoHearts
              features.
            </p>

            <MembershipPlanSelector
              value={membershipPlan}
              onChange={setMembershipPlan}
            />

          </div>}

          {/* Error Message */}
          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {/* Submit Button */}
          <div className="registration-step-actions">
            <button type="button" className="registration-back-button" onClick={() => { setError(""); setRegistrationStep((step) => Math.max(0, step - 1)); }}><ArrowLeft size={17} /> Back</button>
            <button type="submit" className="auth-submit" disabled={loading}>
              {registrationStep === 1 ? <>Continue <ArrowRight size={17} /></> : loading ? "Creating Account..." : "Create Account"}
            </button>
          </div>

        </form>

        <p className="register-terms">
          By creating an account, you agree to our
          <a href="#terms"> Terms & Conditions</a>
          and
          <a href="#privacy"> Privacy Policy</a>.
        </p>

        </div>
        )}

      </div>

    </div>
  );
}

export default Register;