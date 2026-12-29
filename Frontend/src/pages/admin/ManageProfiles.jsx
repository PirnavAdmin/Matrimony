
import { useMemo, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  Briefcase,
  GraduationCap,
  Heart,
  X,
  Calendar,
  User,
} from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

const initialProfiles = [
  {
    id: 1,
    name: "Rahul Sharma",
    age: 28,
    gender: "Male",
    location: "Hyderabad",
    education: "B.Tech",
    occupation: "Software Engineer",
    religion: "Hindu",
    maritalStatus: "Never Married",
    submitted: "23 Dec 2026",
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300",
    about:
      "I am a software engineer who enjoys travelling, reading and spending time with family.",
  },
  {
    id: 2,
    name: "Priya Reddy",
    age: 25,
    gender: "Female",
    location: "Bangalore",
    education: "MBA",
    occupation: "HR Manager",
    religion: "Hindu",
    maritalStatus: "Never Married",
    submitted: "22 Dec 2026",
    status: "Approved",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300",
    about:
      "I am an independent professional who values family, honesty and meaningful relationships.",
  },
  {
    id: 3,
    name: "Arjun Kumar",
    age: 30,
    gender: "Male",
    location: "Chennai",
    education: "M.Tech",
    occupation: "Business Analyst",
    religion: "Hindu",
    maritalStatus: "Never Married",
    submitted: "21 Dec 2026",
    status: "Rejected",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300",
    about:
      "I enjoy learning new technologies and exploring new places.",
  },
  {
    id: 4,
    name: "Sneha Patel",
    age: 26,
    gender: "Female",
    location: "Mumbai",
    education: "B.Com",
    occupation: "Accountant",
    religion: "Hindu",
    maritalStatus: "Never Married",
    submitted: "20 Dec 2026",
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300",
    about:
      "I love music, travelling and maintaining a healthy work-life balance.",
  },
  {
    id: 5,
    name: "Vikram Reddy",
    age: 29,
    gender: "Male",
    location: "Hyderabad",
    education: "MBA",
    occupation: "Marketing Manager",
    religion: "Hindu",
    maritalStatus: "Never Married",
    submitted: "19 Dec 2026",
    status: "Approved",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300",
    about:
      "I am a friendly person who enjoys sports, family gatherings and travelling.",
  },
];

function ManageProfiles() {
  const [profiles, setProfiles] = useState(() => {
    try {
      const saved = localStorage.getItem("twoheartsAdminProfiles");
      return saved ? JSON.parse(saved) : initialProfiles;
    } catch {
      return initialProfiles;
    }
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [genderFilter, setGenderFilter] = useState("All");
  const [selectedProfile, setSelectedProfile] = useState(null);

  const updateProfiles = (updatedProfiles) => {
    setProfiles(updatedProfiles);

    localStorage.setItem(
      "twoheartsAdminProfiles",
      JSON.stringify(updatedProfiles)
    );
  };

  const filteredProfiles = useMemo(() => {
    return profiles.filter((profile) => {
      const matchesSearch =
        profile.name.toLowerCase().includes(search.toLowerCase()) ||
        profile.location.toLowerCase().includes(search.toLowerCase()) ||
        profile.occupation.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || profile.status === statusFilter;

      const matchesGender =
        genderFilter === "All" || profile.gender === genderFilter;

      return matchesSearch && matchesStatus && matchesGender;
    });
  }, [profiles, search, statusFilter, genderFilter]);

  const changeProfileStatus = (id, newStatus) => {
    const updatedProfiles = profiles.map((profile) =>
      profile.id === id
        ? { ...profile, status: newStatus }
        : profile
    );

    updateProfiles(updatedProfiles);

    if (selectedProfile?.id === id) {
      setSelectedProfile((previous) => ({
        ...previous,
        status: newStatus,
      }));
    }
  };

  const pendingCount = profiles.filter(
    (profile) => profile.status === "Pending"
  ).length;

  const approvedCount = profiles.filter(
    (profile) => profile.status === "Approved"
  ).length;

  const rejectedCount = profiles.filter(
    (profile) => profile.status === "Rejected"
  ).length;

  return (
    <div className="admin-layout">

      <AdminSidebar
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />

      <div className="admin-main">

        <AdminNavbar
          openSidebar={() => setSidebarOpen(true)}
        />

        <main className="admin-content">

          {/* PAGE HEADING */}
          <div className="admin-page-heading">
            <div>
              <h1>Manage Profiles</h1>
              <p>
                Review and manage matrimonial profile verification requests.
              </p>
            </div>

            <div className="profiles-total-badge">
              <User size={19} />
              {profiles.length} Profiles
            </div>
          </div>

          {/* PROFILE STATISTICS */}
          <section className="profiles-summary-grid">

            <div className="profiles-summary-card">
              <div className="profiles-summary-icon total">
                <User size={21} />
              </div>
              <span>Total Profiles</span>
              <h2>{profiles.length}</h2>
            </div>

            <div className="profiles-summary-card">
              <div className="profiles-summary-icon pending">
                <Clock size={21} />
              </div>
              <span>Pending Review</span>
              <h2>{pendingCount}</h2>
            </div>

            <div className="profiles-summary-card">
              <div className="profiles-summary-icon approved">
                <CheckCircle size={21} />
              </div>
              <span>Approved</span>
              <h2>{approvedCount}</h2>
            </div>

            <div className="profiles-summary-card">
              <div className="profiles-summary-icon rejected">
                <XCircle size={21} />
              </div>
              <span>Rejected</span>
              <h2>{rejectedCount}</h2>
            </div>

          </section>

          {/* FILTER SECTION */}
          <section className="admin-panel profiles-panel">

            <div className="profiles-toolbar">

              <div className="profiles-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search by name, location or occupation..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="profiles-filters">

                <div className="profiles-filter-control">
                  <Filter size={17} />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <select
                  className="profiles-gender-filter"
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                >
                  <option value="All">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>

              </div>

            </div>

            {/* PROFILES TABLE */}
            <div className="admin-table-wrapper">

              <table className="admin-table profiles-table">

                <thead>
                  <tr>
                    <th>Profile</th>
                    <th>Age / Gender</th>
                    <th>Location</th>
                    <th>Occupation</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredProfiles.length > 0 ? (
                    filteredProfiles.map((profile) => (
                      <tr key={profile.id}>

                        <td>
                          <div className="profile-table-user">
                            <img
                              src={profile.image}
                              alt={profile.name}
                            />

                            <div>
                              <h4>{profile.name}</h4>
                              <p>{profile.education}</p>
                            </div>
                          </div>
                        </td>

                        <td>
                          {profile.age} / {profile.gender}
                        </td>

                        <td>{profile.location}</td>

                        <td>{profile.occupation}</td>

                        <td>{profile.submitted}</td>

                        <td>
                          <span
                            className={`admin-status ${
                              profile.status.toLowerCase()
                            }`}
                          >
                            {profile.status}
                          </span>
                        </td>

                        <td>
                          <div className="profiles-action-buttons">

                            <button
                              type="button"
                              title="View profile"
                              onClick={() =>
                                setSelectedProfile(profile)
                              }
                            >
                              <Eye size={17} />
                            </button>

                            {profile.status === "Pending" && (
                              <>
                                <button
                                  type="button"
                                  className="approve-profile-button"
                                  title="Approve profile"
                                  onClick={() =>
                                    changeProfileStatus(
                                      profile.id,
                                      "Approved"
                                    )
                                  }
                                >
                                  <CheckCircle size={17} />
                                </button>

                                <button
                                  type="button"
                                  className="reject-profile-button"
                                  title="Reject profile"
                                  onClick={() =>
                                    changeProfileStatus(
                                      profile.id,
                                      "Rejected"
                                    )
                                  }
                                >
                                  <XCircle size={17} />
                                </button>
                              </>
                            )}

                          </div>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="profiles-empty">
                        No profiles found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            <div className="profiles-table-footer">
              Showing {filteredProfiles.length} of {profiles.length} profiles
            </div>

          </section>

        </main>

      </div>

      {/* PROFILE DETAILS MODAL */}
      {selectedProfile && (
        <div
          className="profile-modal-overlay"
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="profile-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="profile-modal-header">
              <h2>Profile Details</h2>

              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="profile-modal-user">

              <img
                src={selectedProfile.image}
                alt={selectedProfile.name}
              />

              <h2>{selectedProfile.name}</h2>

              <p>
                {selectedProfile.age} years • {selectedProfile.gender}
              </p>

              <span
                className={`admin-status ${
                  selectedProfile.status.toLowerCase()
                }`}
              >
                {selectedProfile.status}
              </span>

            </div>

            <div className="profile-details-information">

              <div>
                <MapPin size={18} />
                <span>{selectedProfile.location}</span>
              </div>

              <div>
                <GraduationCap size={18} />
                <span>{selectedProfile.education}</span>
              </div>

              <div>
                <Briefcase size={18} />
                <span>{selectedProfile.occupation}</span>
              </div>

              <div>
                <Heart size={18} />
                <span>{selectedProfile.religion}</span>
              </div>

              <div>
                <Calendar size={18} />
                <span>{selectedProfile.maritalStatus}</span>
              </div>

            </div>

            <div className="profile-about">
              <h3>About Profile</h3>
              <p>{selectedProfile.about}</p>
            </div>

            {selectedProfile.status === "Pending" && (
              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="approve-modal-button"
                  onClick={() =>
                    changeProfileStatus(
                      selectedProfile.id,
                      "Approved"
                    )
                  }
                >
                  <CheckCircle size={17} />
                  Approve Profile
                </button>

                <button
                  type="button"
                  className="reject-modal-button"
                  onClick={() =>
                    changeProfileStatus(
                      selectedProfile.id,
                      "Rejected"
                    )
                  }
                >
                  <XCircle size={17} />
                  Reject Profile
                </button>

              </div>
            )}

            <button
              type="button"
              className="profile-close-button"
              onClick={() => setSelectedProfile(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageProfiles;
