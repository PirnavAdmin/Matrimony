import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, User, MapPin, Briefcase, GraduationCap } from "lucide-react";
import api from "../api/api";

// Frontend height string <-> Backend HeightCm (int) conversion
const HEIGHT_TO_CM = {
  "4'10\"": 147,
  "5'0\"": 152,
  "5'2\"": 157,
  "5'4\"": 163,
  "5'6\"": 168,
  "5'8\"": 173,
  "5'10\"": 178,
  "6'0\"": 183,
  "6'2\"": 188,
};

const CM_TO_HEIGHT = Object.fromEntries(
  Object.entries(HEIGHT_TO_CM).map(([label, cm]) => [cm, label])
);

function CreateProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    dateOfBirth: "",
    height: "",
    maritalStatus: "",
    religion: "",
    caste: "",
    motherTongue: "",
    education: "",
    profession: "",
    income: "",
    country: "India",
    state: "",
    city: "",
    about: "",
  });

  const [isExistingProfile, setIsExistingProfile] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Page open avvagane database nundi existing profile fetch cheyadam
  useEffect(() => {
    const loadMyProfile = async () => {
      try {
        setFetching(true);
        const res = await api.get("/profiles/me");
        const data = res.data;

        // "City, State, Country" string ni split chestunnam
        const parts = (data.location || "").split(",").map((p) => p.trim());
        const city = parts[0] || "";
        const state = parts[1] || "";
        const country = parts[2] || "India";

        setProfile({
          dateOfBirth: data.dateOfBirth || "",
          height: data.heightCm ? CM_TO_HEIGHT[data.heightCm] || "" : "",
          maritalStatus: data.maritalStatus || "",
          religion: data.religion || "",
          caste: data.caste || "",
          motherTongue: data.motherTongue || "",
          education: data.education || "",
          profession: data.profession || "",
          income: data.annualIncome || "",
          country,
          state,
          city,
          about: data.aboutMe || "",
        });

        setIsExistingProfile(true);
        localStorage.setItem("twoheartsProfile", JSON.stringify(data));
      } catch (err) {
        // 404 ante user ki inka profile ledu — normal create mode
        if (err.response?.status !== 404) {
          console.error("Failed to load profile:", err);
        }
      } finally {
        setFetching(false);
      }
    };

    loadMyProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (Object.values(profile).some((value) => !value.trim())) {
      setError("Please fill all profile details.");
      return;
    }

    const savedUser = JSON.parse(localStorage.getItem("twoheartsUser") || "{}");

    const payload = {
      gender: savedUser.gender === "Female" ? "Female" : "Male",
      dateOfBirth: profile.dateOfBirth,
      religion: profile.religion,
      caste: profile.caste.trim(),
      motherTongue: profile.motherTongue,
      maritalStatus: profile.maritalStatus,
      heightCm: HEIGHT_TO_CM[profile.height] || null,
      location: `${profile.city.trim()}, ${profile.state.trim()}, ${profile.country.trim()}`,
      education: profile.education.trim(),
      profession: profile.profession.trim(),
      annualIncome: profile.income,
      siblingsCount: 0,
      aboutMe: profile.about.trim(),
      phone: savedUser.phone || null,
    };

    try {
      setLoading(true);

      // Existing profile unte PUT /api/profiles/me, lekapothe POST /api/profiles
      const response = isExistingProfile
        ? await api.put("/profiles/me", payload)
        : await api.post("/profiles", payload);

      localStorage.setItem("twoheartsProfile", JSON.stringify(response.data));

      if (isExistingProfile) {
        setSuccess("Profile updated successfully!");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors &&
          Object.values(err.response.data.errors).flat().join(" ")) ||
        "Could not save profile. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">

      <header className="profile-header">
        <Link to="/" className="profile-logo">
          <Heart fill="#e84c78" color="#e84c78" />
          TwoHearts
        </Link>

        <span>{isExistingProfile ? "My Profile" : "Step 2 of 3"}</span>
      </header>

      <div className="profile-container">

        <div className="profile-heading">
          <h1>{isExistingProfile ? "My Profile" : "Create Your Profile"}</h1>
          <p>
            {isExistingProfile
              ? "View or update your profile details saved in your account."
              : "Tell us about yourself to find your perfect life partner."}
          </p>
        </div>

        {fetching ? (
          <p>Loading your profile...</p>
        ) : (
          <form onSubmit={handleSubmit}>

            <h3><User size={20} /> Personal Information</h3>

            <div className="profile-grid">

              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={profile.dateOfBirth}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Height</label>
                <select name="height" value={profile.height} onChange={handleChange}>
                  <option value="">Select Height</option>
                  <option>4'10"</option>
                  <option>5'0"</option>
                  <option>5'2"</option>
                  <option>5'4"</option>
                  <option>5'6"</option>
                  <option>5'8"</option>
                  <option>5'10"</option>
                  <option>6'0"</option>
                  <option>6'2"</option>
                </select>
              </div>

              <div className="form-group">
                <label>Marital Status</label>
                <select name="maritalStatus" value={profile.maritalStatus} onChange={handleChange}>
                  <option value="">Select Status</option>
                  <option>Never Married</option>
                  <option>Divorced</option>
                  <option>Widowed</option>
                  <option>Awaiting Divorce</option>
                </select>
              </div>

              <div className="form-group">
                <label>Religion</label>
                <select name="religion" value={profile.religion} onChange={handleChange}>
                  <option value="">Select Religion</option>
                  <option>Hindu</option>
                  <option>Muslim</option>
                  <option>Christian</option>
                  <option>Sikh</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Caste</label>
                <input
                  name="caste"
                  placeholder="Enter caste"
                  value={profile.caste}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Mother Tongue</label>
                <select name="motherTongue" value={profile.motherTongue} onChange={handleChange}>
                  <option value="">Select Language</option>
                  <option>Telugu</option>
                  <option>Hindi</option>
                  <option>English</option>
                  <option>Tamil</option>
                  <option>Kannada</option>
                  <option>Malayalam</option>
                  <option>Other</option>
                </select>
              </div>

            </div>

            <h3><GraduationCap size={20} /> Education & Career</h3>

            <div className="profile-grid">

              <div className="form-group">
                <label>Education</label>
                <input
                  name="education"
                  placeholder="Ex: B.Tech, MBA"
                  value={profile.education}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Profession</label>
                <input
                  name="profession"
                  placeholder="Ex: Software Engineer"
                  value={profile.profession}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Annual Income</label>
                <select name="income" value={profile.income} onChange={handleChange}>
                  <option value="">Select Income</option>
                  <option>Below 3 Lakhs</option>
                  <option>3 - 5 Lakhs</option>
                  <option>5 - 10 Lakhs</option>
                  <option>10 - 15 Lakhs</option>
                  <option>15 - 25 Lakhs</option>
                  <option>Above 25 Lakhs</option>
                </select>
              </div>

            </div>

            <h3><MapPin size={20} /> Location Details</h3>

            <div className="profile-grid">

              <div className="form-group">
                <label>Country</label>
                <input
                  name="country"
                  value={profile.country}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>State</label>
                <input
                  name="state"
                  placeholder="Enter state"
                  value={profile.state}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>City</label>
                <input
                  name="city"
                  placeholder="Enter city"
                  value={profile.city}
                  onChange={handleChange}
                />
              </div>

            </div>

            <h3><Briefcase size={20} /> About Yourself</h3>

            <div className="form-group">
              <textarea
                name="about"
                placeholder="Write something about yourself..."
                value={profile.about}
                onChange={handleChange}
                rows="5"
              />
            </div>

            {error && <p className="error-message">{error}</p>}
            {success && <p style={{ color: "green", marginBottom: "12px" }}>{success}</p>}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading
                ? "Saving..."
                : isExistingProfile
                  ? "Update Profile"
                  : "Save Profile & Continue"}
            </button>

          </form>
        )}

      </div>
    </div>
  );
}

export default CreateProfile;