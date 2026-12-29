import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  SlidersHorizontal,
  X,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../api/api";

const DEFAULT_FEMALE_IMAGE =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500";
const DEFAULT_MALE_IMAGE =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500";

function cmToFeet(cm) {
  if (!cm) return "Not shared";
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

function mapSearchResult(item) {
  const image =
    item.photoUrl ||
    (item.gender === "Female" ? DEFAULT_FEMALE_IMAGE : DEFAULT_MALE_IMAGE);

  return {
    id: item.profileId,
    userId: item.userId,
    gender: item.gender,
    name: item.fullName,
    age: item.age,
    city: item.location || "Not shared",
    profession: item.profession || "Not shared",
    education: item.education || "Not shared",
    maritalStatus: item.maritalStatus || "Not shared",
    height: cmToFeet(item.heightCm),
    image,
    interestStatus: item.interestStatus,
    isFeatured: item.isFeatured,
    bio: `${item.maritalStatus || "Member"} • ${item.education || ""} • ${item.profession || ""}`,
  };
}

function Matches() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");
  const [profession, setProfession] = useState("All");
  const [maxAge, setMaxAge] = useState("40");
  const [likedProfiles, setLikedProfiles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("twoheartsInterests") || "[]");
    } catch {
      return [];
    }
  });
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [profilePage, setProfilePage] = useState(0);
  const [pageTurn, setPageTurn] = useState("forward");

  useEffect(() => {
    const loadProfiles = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get("/search", {
          params: {
            pageNumber: 1,
            pageSize: 30,
          },
        });

        // PagedResultDto lo Items / items untundi (or plain array fallback)
        const rawList = Array.isArray(res.data)
          ? res.data
          : res.data?.items || res.data?.results || [];

        setProfiles(rawList.map(mapSearchResult));
      } catch (err) {
        console.error("Failed to load matches:", err);
        setError(
          err.response?.data?.message ||
            "Could not load matches. Make sure you are logged in."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfiles();
  }, []);

  const filteredProfiles = profiles.filter((profile) => {
    const q = search.toLowerCase();
    const matchesSearch =
      profile.name.toLowerCase().includes(q) ||
      profile.city.toLowerCase().includes(q) ||
      profile.profession.toLowerCase().includes(q);

    const matchesCity =
      city === "All" ||
      profile.city.toLowerCase().includes(city.toLowerCase());

    const matchesProfession =
      profession === "All" ||
      profile.profession.toLowerCase().includes(profession.toLowerCase());

    const matchesAge = profile.age <= Number(maxAge);

    return matchesSearch && matchesCity && matchesProfession && matchesAge;
  });

  const toggleLike = (id) => {
    setLikedProfiles((previous) => {
      const updated = previous.includes(id)
        ? previous.filter((profileId) => profileId !== id)
        : [...previous, id];
      localStorage.setItem("twoheartsInterests", JSON.stringify(updated));
      return updated;
    });
  };

  const clearFilters = () => {
    setSearch("");
    setCity("All");
    setProfession("All");
    setMaxAge("40");
  };

  return (
    <div className="matches-page">
      {/* HEADER */}
      <header className="matches-header">
        <Link to="/" className="matches-logo">
          <Heart fill="#e84c78" color="#e84c78" />
          <span>TwoHearts</span>
        </Link>

        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/matches" className="active">
            Find Matches
          </Link>
          <Link to="/messages">Messages</Link>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="matches-container">
        <section className="matches-banner">
          <div>
            <span className="matches-small-title">
              YOUR PERFECT MATCH AWAITS
            </span>
            <h1>Find Your Life Partner</h1>
            <p>
              Discover meaningful connections and find someone special to share
              your journey.
            </p>
          </div>

          <Heart size={65} fill="#ffffff" color="#ffffff" />
        </section>

        {/* FILTER SECTION */}
        <section className="filter-section">
          <div className="filter-heading">
            <div>
              <SlidersHorizontal size={21} />
              <h2>Find Your Match</h2>
            </div>

            <button
              type="button"
              className="clear-filter"
              onClick={clearFilters}
            >
              <X size={16} />
              Clear Filters
            </button>
          </div>

          <div className="filter-grid">
            <div className="filter-group">
              <label>Search Profiles</label>
              <div className="filter-input">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Name, city or profession"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <label>City</label>
              <select value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="All">All Cities</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Chennai">Chennai</option>
                <option value="Warangal">Warangal</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Profession</label>
              <select
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
              >
                <option value="All">All Professions</option>
                <option value="Software Engineer">Software Engineer</option>
                <option value="Doctor">Doctor</option>
                <option value="Designer">Designer</option>
                <option value="Teacher">Teacher</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Maximum Age: {maxAge}</label>
              <input
                type="range"
                min="20"
                max="40"
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* PROFILE RESULTS */}
        <section className="matches-results">
          <div className="results-heading">
            <div>
              <h2>Recommended Profiles</h2>
              <p>{filteredProfiles.length} profiles found</p>
            </div>
          </div>

          {loading ? (
            <div className="no-match-results">
              <h3>Loading matches from database...</h3>
            </div>
          ) : error ? (
            <div className="no-match-results">
              <h3>{error}</h3>
            </div>
          ) : filteredProfiles.length > 0 ? (
            <div className="matches-grid">
              {filteredProfiles.map((profile) => (
                <div className="match-card" key={profile.id}>
                  <div className="match-image">
                    <img src={profile.image} alt={profile.name} />

                    <button
                      type="button"
                      className={`like-button ${
                        likedProfiles.includes(profile.id) ? "liked" : ""
                      }`}
                      onClick={() => toggleLike(profile.id)}
                      aria-label={
                        likedProfiles.includes(profile.id)
                          ? "Unlike profile"
                          : "Like profile"
                      }
                    >
                      <Heart
                        size={21}
                        fill={
                          likedProfiles.includes(profile.id)
                            ? "#e84c78"
                            : "none"
                        }
                      />
                    </button>

                    <span className="verified-label">
                      <User size={13} />
                      {profile.isFeatured ? "Featured" : "Profile"}
                    </span>
                  </div>

                  <div className="match-details">
                    <h3>{profile.name}</h3>
                    <p className="match-age">
                      {profile.age} Years • {profile.height}
                    </p>

                    <div className="match-info">
                      <span>
                        <MapPin size={15} />
                        {profile.city}
                      </span>

                      <span>
                        <Briefcase size={15} />
                        {profile.profession}
                      </span>

                      <span>
                        <GraduationCap size={15} />
                        {profile.education}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="view-profile-button"
                      onClick={() => {
                        setSelectedProfile(profile);
                        setProfilePage(0);
                      }}
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-match-results">
              <Search size={40} />
              <h3>No profiles found</h3>
              <p>Try changing your search or filters.</p>
              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </main>

      {/* PROFILE DETAILS MODAL */}
      {selectedProfile && (
        <div
          className="profile-modal-overlay"
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedProfile(null)}
              aria-label="Close profile"
            >
              <X size={22} />
            </button>

            <div className="profile-book">
              <article
                key={`${selectedProfile.id}-${profilePage}`}
                className={`profile-book-page turn-${pageTurn}`}
              >
                <div className="book-page-topline">
                  <span>TwoHearts • Profile</span>
                  <span>{String(profilePage + 1).padStart(2, "0")} / 03</span>
                </div>
                {profilePage === 0 && (
                  <div className="book-profile-cover">
                    <img
                      src={selectedProfile.image}
                      alt={selectedProfile.name}
                    />
                    <h2>{selectedProfile.name}</h2>
                    <p>
                      {selectedProfile.age} years • {selectedProfile.height}
                    </p>
                    <blockquote>{selectedProfile.bio}</blockquote>
                  </div>
                )}
                {profilePage === 1 && (
                  <>
                    <h2>Roots & location</h2>
                    <div className="book-fact">
                      <MapPin size={19} />
                      <div>
                        <strong>Location</strong>
                        <span>{selectedProfile.city}</span>
                      </div>
                    </div>
                    <div className="book-fact">
                      <Heart size={19} />
                      <div>
                        <strong>Marital Status</strong>
                        <span>{selectedProfile.maritalStatus}</span>
                      </div>
                    </div>
                  </>
                )}
                {profilePage === 2 && (
                  <>
                    <h2>Education & career</h2>
                    <div className="book-fact">
                      <GraduationCap size={19} />
                      <div>
                        <strong>Education</strong>
                        <span>{selectedProfile.education}</span>
                      </div>
                    </div>
                    <div className="book-fact">
                      <Briefcase size={19} />
                      <div>
                        <strong>Profession</strong>
                        <span>{selectedProfile.profession}</span>
                      </div>
                    </div>
                  </>
                )}
              </article>
              <div className="profile-book-controls">
                <button
                  type="button"
                  disabled={profilePage === 0}
                  onClick={() => {
                    setPageTurn("backward");
                    setProfilePage((page) => Math.max(0, page - 1));
                  }}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={19} /> Previous
                </button>
                <div
                  className="book-page-dots"
                  aria-label={`Page ${profilePage + 1} of 3`}
                >
                  {Array.from({ length: 3 }, (_, index) => (
                    <button
                      type="button"
                      key={index}
                      className={index === profilePage ? "active" : ""}
                      onClick={() => {
                        setPageTurn(
                          index > profilePage ? "forward" : "backward"
                        );
                        setProfilePage(index);
                      }}
                      aria-label={`Go to page ${index + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  disabled={profilePage === 2}
                  onClick={() => {
                    setPageTurn("forward");
                    setProfilePage((page) => Math.min(2, page + 1));
                  }}
                  aria-label="Next page"
                >
                  Next <ChevronRight size={19} />
                </button>
              </div>
            </div>

            <div className="modal-profile-content">
              <button
                type="button"
                className="modal-like-button"
                onClick={() => toggleLike(selectedProfile.id)}
              >
                <Heart
                  size={18}
                  fill={
                    likedProfiles.includes(selectedProfile.id)
                      ? "#ffffff"
                      : "none"
                  }
                />
                {likedProfiles.includes(selectedProfile.id)
                  ? "Liked"
                  : "Like Profile"}
              </button>

              <Link
                to="/messages"
                className="modal-message-button"
                state={{ profile: selectedProfile }}
                onClick={() => setSelectedProfile(null)}
              >
                Message
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Matches;