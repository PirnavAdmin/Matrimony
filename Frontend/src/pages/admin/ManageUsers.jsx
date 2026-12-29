
import { useMemo, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  UserCheck,
  UserX,
  Users,
  X,
  Mail,
  Calendar,
  MapPin,
  Phone,
} from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

const initialUsers = [
  {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    phone: "9876543210",
    gender: "Male",
    age: 28,
    location: "Hyderabad",
    joined: "23 Dec 2026",
    status: "Active",
    verification: "Verified",
  },
  {
    id: 2,
    name: "Priya Reddy",
    email: "priya@gmail.com",
    phone: "9876543211",
    gender: "Female",
    age: 25,
    location: "Bangalore",
    joined: "22 Dec 2026",
    status: "Active",
    verification: "Pending",
  },
  {
    id: 3,
    name: "Arjun Kumar",
    email: "arjun@gmail.com",
    phone: "9876543212",
    gender: "Male",
    age: 30,
    location: "Chennai",
    joined: "21 Dec 2026",
    status: "Inactive",
    verification: "Verified",
  },
  {
    id: 4,
    name: "Sneha Patel",
    email: "sneha@gmail.com",
    phone: "9876543213",
    gender: "Female",
    age: 26,
    location: "Mumbai",
    joined: "20 Dec 2026",
    status: "Active",
    verification: "Pending",
  },
  {
    id: 5,
    name: "Vikram Reddy",
    email: "vikram@gmail.com",
    phone: "9876543214",
    gender: "Male",
    age: 29,
    location: "Hyderabad",
    joined: "19 Dec 2026",
    status: "Active",
    verification: "Verified",
  },
  {
    id: 6,
    name: "Ananya Sharma",
    email: "ananya@gmail.com",
    phone: "9876543215",
    gender: "Female",
    age: 24,
    location: "Delhi",
    joined: "18 Dec 2026",
    status: "Active",
    verification: "Verified",
  },
  {
    id: 7,
    name: "Karthik Rao",
    email: "karthik@gmail.com",
    phone: "9876543216",
    gender: "Male",
    age: 27,
    location: "Pune",
    joined: "17 Dec 2026",
    status: "Active",
    verification: "Pending",
  },
];

function ManageUsers() {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem("twoheartsAdminUsers");
      return saved ? JSON.parse(saved) : initialUsers;
    } catch {
      return initialUsers;
    }
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);

  const saveUsers = (updatedUsers) => {
    setUsers(updatedUsers);
    localStorage.setItem(
      "twoheartsAdminUsers",
      JSON.stringify(updatedUsers)
    );
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.location.toLowerCase().includes(search.toLowerCase());

      const matchesGender =
        genderFilter === "All" || user.gender === genderFilter;

      const matchesStatus =
        statusFilter === "All" ||
        user.status === statusFilter ||
        user.verification === statusFilter;

      return matchesSearch && matchesGender && matchesStatus;
    });
  }, [users, search, genderFilter, statusFilter]);

  const toggleUserStatus = (id) => {
    const updatedUsers = users.map((user) =>
      user.id === id
        ? {
            ...user,
            status:
              user.status === "Active" ? "Inactive" : "Active",
          }
        : user
    );

    saveUsers(updatedUsers);
  };

  const verifyUser = (id) => {
    const updatedUsers = users.map((user) =>
      user.id === id
        ? { ...user, verification: "Verified" }
        : user
    );

    saveUsers(updatedUsers);

    if (selectedUser?.id === id) {
      setSelectedUser((previous) => ({
        ...previous,
        verification: "Verified",
      }));
    }
  };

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
              <h1>Manage Users</h1>
              <p>
                View, search and manage TwoHearts registered members.
              </p>
            </div>

            <div className="users-total-badge">
              <Users size={19} />
              {users.length} Total Users
            </div>
          </div>

          {/* USER STATISTICS */}
          <div className="users-summary-grid">

            <div className="users-summary-card">
              <span>Total Users</span>
              <h2>{users.length}</h2>
            </div>

            <div className="users-summary-card">
              <span>Active Users</span>
              <h2>
                {users.filter((user) => user.status === "Active").length}
              </h2>
            </div>

            <div className="users-summary-card">
              <span>Verified Users</span>
              <h2>
                {
                  users.filter(
                    (user) => user.verification === "Verified"
                  ).length
                }
              </h2>
            </div>

            <div className="users-summary-card">
              <span>Pending Verification</span>
              <h2>
                {
                  users.filter(
                    (user) => user.verification === "Pending"
                  ).length
                }
              </h2>
            </div>

          </div>

          {/* SEARCH AND FILTERS */}
          <section className="admin-panel users-management-panel">

            <div className="users-toolbar">

              <div className="users-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search name, email or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="users-filters">
                <div className="users-filter-control">
                  <Filter size={17} />

                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                  >
                    <option value="All">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <select
                  className="users-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                </select>

              </div>

            </div>

            {/* USERS TABLE */}
            <div className="admin-table-wrapper">

              <table className="admin-table users-table">

                <thead>
                  <tr>
                    <th>Member Details</th>
                    <th>Gender / Age</th>
                    <th>Location</th>
                    <th>Joined Date</th>
                    <th>Verification</th>
                    <th>Account Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id}>

                        <td>
                          <div className="admin-table-user">
                            <div className="admin-user-avatar">
                              {user.name.charAt(0)}
                            </div>

                            <div>
                              <h4>{user.name}</h4>
                              <p>{user.email}</p>
                            </div>
                          </div>
                        </td>

                        <td>
                          {user.gender}, {user.age}
                        </td>

                        <td>{user.location}</td>

                        <td>{user.joined}</td>

                        <td>
                          <span
                            className={`admin-status ${
                              user.verification.toLowerCase()
                            }`}
                          >
                            {user.verification}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-status ${
                              user.status.toLowerCase()
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>

                        <td>
                          <div className="users-action-buttons">

                            <button
                              type="button"
                              title="View user"
                              onClick={() => setSelectedUser(user)}
                            >
                              <Eye size={17} />
                            </button>

                            {user.verification === "Pending" && (
                              <button
                                type="button"
                                title="Verify user"
                                className="verify-user-button"
                                onClick={() => verifyUser(user.id)}
                              >
                                <UserCheck size={17} />
                              </button>
                            )}

                            <button
                              type="button"
                              title={
                                user.status === "Active"
                                  ? "Deactivate user"
                                  : "Activate user"
                              }
                              className="toggle-user-button"
                              onClick={() => toggleUserStatus(user.id)}
                            >
                              {user.status === "Active" ? (
                                <UserX size={17} />
                              ) : (
                                <UserCheck size={17} />
                              )}
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="users-empty">
                        No users found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            <div className="users-table-footer">
              Showing {filteredUsers.length} of {users.length} users
            </div>

          </section>

        </main>

      </div>

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div
          className="user-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="user-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="user-modal-header">
              <h2>Member Details</h2>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="user-modal-profile">
              <div className="user-modal-avatar">
                {selectedUser.name.charAt(0)}
              </div>

              <h2>{selectedUser.name}</h2>
              <p>{selectedUser.verification} Profile</p>
            </div>

            <div className="user-modal-information">

              <div>
                <Mail size={18} />
                <span>{selectedUser.email}</span>
              </div>

              <div>
                <Phone size={18} />
                <span>{selectedUser.phone}</span>
              </div>

              <div>
                <Calendar size={18} />
                <span>
                  {selectedUser.age} years old
                </span>
              </div>

              <div>
                <MapPin size={18} />
                <span>{selectedUser.location}</span>
              </div>

            </div>

            <div className="user-modal-actions">

              {selectedUser.verification === "Pending" && (
                <button
                  type="button"
                  className="verify-modal-button"
                  onClick={() => verifyUser(selectedUser.id)}
                >
                  <UserCheck size={17} />
                  Verify Profile
                </button>
              )}

              <button
                type="button"
                className="close-modal-button"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageUsers;
