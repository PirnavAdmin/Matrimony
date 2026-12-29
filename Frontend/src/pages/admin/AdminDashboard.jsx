
import { useState } from "react";
import {
  Users,
  UserCheck,
  Heart,
  Flag,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  CalendarDays,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const statistics = [
    {
      title: "Total Members",
      value: "2,450",
      change: "+12.5%",
      positive: true,
      icon: Users,
      color: "blue",
      description: "Compared to last month",
    },
    {
      title: "Verified Profiles",
      value: "1,820",
      change: "+8.2%",
      positive: true,
      icon: UserCheck,
      color: "green",
      description: "Compared to last month",
    },
    {
      title: "Successful Matches",
      value: "980",
      change: "+15.3%",
      positive: true,
      icon: Heart,
      color: "pink",
      description: "Compared to last month",
    },
    {
      title: "Reported Profiles",
      value: "12",
      change: "-2.4%",
      positive: false,
      icon: Flag,
      color: "orange",
      description: "Compared to last month",
    },
  ];

  const recentUsers = [
    {
      id: 1,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      gender: "Male",
      date: "23 Dec 2026",
      status: "Verified",
      avatar: "R",
    },
    {
      id: 2,
      name: "Priya Reddy",
      email: "priya@gmail.com",
      gender: "Female",
      date: "22 Dec 2026",
      status: "Pending",
      avatar: "P",
    },
    {
      id: 3,
      name: "Arjun Kumar",
      email: "arjun@gmail.com",
      gender: "Male",
      date: "22 Dec 2026",
      status: "Verified",
      avatar: "A",
    },
    {
      id: 4,
      name: "Sneha Patel",
      email: "sneha@gmail.com",
      gender: "Female",
      date: "21 Dec 2026",
      status: "Pending",
      avatar: "S",
    },
    {
      id: 5,
      name: "Vikram Reddy",
      email: "vikram@gmail.com",
      gender: "Male",
      date: "20 Dec 2026",
      status: "Verified",
      avatar: "V",
    },
  ];

  const activities = [
    {
      title: "New member registered",
      description: "Rahul Sharma joined TwoHearts",
      time: "10 minutes ago",
      color: "blue",
    },
    {
      title: "Profile verified",
      description: "Ananya's profile was verified",
      time: "30 minutes ago",
      color: "green",
    },
    {
      title: "New report received",
      description: "A profile was reported for review",
      time: "1 hour ago",
      color: "orange",
    },
    {
      title: "Successful match",
      description: "A new connection was created",
      time: "2 hours ago",
      color: "pink",
    },
  ];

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
              <h1>Dashboard Overview</h1>
              <p>
                Welcome back, Administrator! Here's what's
                happening with TwoHearts.
              </p>
            </div>

            <button className="admin-date-button">
              <CalendarDays size={18} />
              December 2026
            </button>
          </div>

          {/* STATISTICS */}
          <section className="admin-stats-grid">

            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className="admin-stat-card"
                  key={item.title}
                >
                  <div className="admin-stat-top">
                    <div
                      className={`admin-stat-icon ${item.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <button
                      className="admin-more"
                      aria-label={`More options for ${item.title}`}
                    >
                      <MoreHorizontal size={21} />
                    </button>
                  </div>

                  <p className="admin-stat-title">
                    {item.title}
                  </p>

                  <h2>{item.value}</h2>

                  <div className="admin-stat-bottom">
                    <span
                      className={
                        item.positive
                          ? "admin-positive"
                          : "admin-negative"
                      }
                    >
                      {item.positive ? (
                        <TrendingUp size={15} />
                      ) : (
                        <TrendingDown size={15} />
                      )}

                      {item.change}
                    </span>

                    <span>{item.description}</span>
                  </div>
                </div>
              );
            })}

          </section>

          {/* MAIN DASHBOARD GRID */}
          <section className="admin-dashboard-grid">

            {/* RECENT USERS */}
            <div className="admin-panel recent-users-panel">

              <div className="admin-panel-heading">
                <div>
                  <h2>Recent Registrations</h2>
                  <p>Latest members joining TwoHearts</p>
                </div>

                <a href="/admin/users">
                  View All <ArrowUpRight size={16} />
                </a>
              </div>

              <div className="admin-table-wrapper">

                <table className="admin-table">

                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Gender</th>
                      <th>Joined Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentUsers.map((user) => (
                      <tr key={user.id}>

                        <td>
                          <div className="admin-table-user">
                            <div className="admin-user-avatar">
                              {user.avatar}
                            </div>

                            <div>
                              <h4>{user.name}</h4>
                              <p>{user.email}</p>
                            </div>
                          </div>
                        </td>

                        <td>{user.gender}</td>

                        <td>{user.date}</td>

                        <td>
                          <span
                            className={`admin-status ${
                              user.status.toLowerCase()
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            </div>

            {/* RECENT ACTIVITY */}
            <div className="admin-panel activity-panel">

              <div className="admin-panel-heading">
                <div>
                  <h2>Recent Activity</h2>
                  <p>Latest platform activities</p>
                </div>

                <button
                  className="admin-more"
                  aria-label="More activity options"
                >
                  <MoreHorizontal size={21} />
                </button>
              </div>

              <div className="admin-activity-list">

                {activities.map((activity, index) => (
                  <div
                    className="admin-activity-item"
                    key={index}
                  >

                    <div
                      className={`admin-activity-icon ${activity.color}`}
                    >
                      <Clock size={17} />
                    </div>

                    <div className="admin-activity-details">
                      <h4>{activity.title}</h4>

                      <p>{activity.description}</p>

                      <span>{activity.time}</span>
                    </div>

                  </div>
                ))}

              </div>
            </div>

          </section>

          {/* BOTTOM INFORMATION */}
          <section className="admin-welcome-banner">

            <div>
              <span>TwoHearts Administration</span>

              <h2>
                Building meaningful connections every day.
              </h2>

              <p>
                Manage members, verify profiles and keep
                your matrimony community safe.
              </p>
            </div>

            <div className="admin-banner-icon">
              <Heart size={65} fill="currentColor" />
            </div>

          </section>

        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
