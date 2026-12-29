
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Heart,
  LayoutDashboard,
  User,
  Search,
  MessageCircle,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  MapPin,
  GraduationCap,
  Briefcase,
  Users,
  Eye,
  ChevronRight,
  ChevronDown,
  UserPlus,
  
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("twoheartsUser") || "{}");
    } catch {
      return {};
    }
  })();

  const profile = JSON.parse(
    localStorage.getItem("twoheartsProfile") || "{}"
  );

  const name = user.fullName?.trim() || user.name?.trim() || user.email?.split("@")[0] || "Member";
  const savedPlan = (() => {
    try {
      return JSON.parse(localStorage.getItem("twoheartsUserPlan") || "null")?.plan || user.membershipPlan || "bronze";
    } catch {
      return user.membershipPlan || "bronze";
    }
  })();
  const membershipOptions = [
    { id: "free-trial", name: "Free Trial", price: "Free", duration: "14 days" },
    { id: "bronze", name: "Bronze", price: "₹499", duration: "30 days" },
    { id: "gold", name: "Gold", price: "₹1,499", duration: "90 days" },
    { id: "platinum", name: "Platinum", price: "₹2,999", duration: "180 days" },
  ];

  const interests = (() => {
    try {
      return JSON.parse(localStorage.getItem("twoheartsInterests") || "[]");
    } catch {
      return [];
    }
  })();
  const matchNames = ["Priya Sharma", "Ananya Reddy", "Sneha Patel", "Kavya Rao", "Meera Kumar", "Divya Singh", "Aarohi Nair", "Ishita Verma", "Nisha Menon", "Pooja Iyer", "Riya Kapoor", "Sanjana Das", "Neha Joshi", "Aditi Kulkarni", "Maya Thomas", "Kiran Reddy", "Arjun Mehta", "Rahul Nair", "Vikram Shah", "Aditya Rao", "Rohan Banerjee", "Siddharth Iyer", "Manav Patel", "Dev Malhotra", "Naveen Kumar", "Sameer Khan", "Akhil Varma", "Joseph Mathew", "Harish Rao", "Yash Desai"];
  const notifications = [
    ...interests.map((id) => ({
      id: `interest-${id}`,
      title: "Interest sent",
      detail: `Your interest in ${matchNames[id - 1] || "a profile"} is waiting for a response.`,
      time: "Awaiting response",
      path: "/matches",
    })),
    ...(!profile.profession || !profile.city ? [{
      id: "profile-update",
      title: "Complete your profile",
      detail: "Add your profession and city to help partners learn about you.",
      time: "Profile update",
      path: "/create-profile",
    }] : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem("twoheartsUser");
    localStorage.removeItem("twoheartsProfile");
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "My Profile", icon: User, path: "/create-profile" },
    { name: "Find Matches", icon: Search, path: "/matches" },
    { name: "Messages", icon: MessageCircle, path: "/messages" },
    { name: "Notifications", icon: Bell, path: "/notifications" },
    { name: "Settings", icon: Settings, path: "/settings" },
  ];

  const matches = [
    {
      id: 1,
      name: "Priya Sharma",
      age: 25,
      profession: "Software Engineer",
      location: "Hyderabad",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400"
    },
    {
      id: 2,
      name: "Ananya Reddy",
      age: 24,
      profession: "Doctor",
      location: "Bangalore",
      image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400"
    },
    {
      id: 3,
      name: "Sneha Patel",
      age: 26,
      profession: "Designer",
      location: "Chennai",
      image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400"
    }
  ];
  const unreadMessageCount = (() => {
    try {
      const conversations = JSON.parse(localStorage.getItem("twoheartsMessages") || "[]");
      return conversations.reduce((total, conversation) => total + (Number(conversation.unread) || 0), 0);
    } catch {
      return 0;
    }
  })();

  return (
    <div className="dashboard-layout">

      {/* Mobile Menu */}

      <button
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="dashboard-logo">
          <Heart fill="#e84c78" color="#e84c78" size={28} />
          <h2>TwoHearts</h2>
        </div>

        <div className="sidebar-profile">
          <div className="sidebar-avatar">
            {name.charAt(0).toUpperCase()}
          </div>

          <h3>{name}</h3>
          <p>Premium Member</p>
        </div>

        <nav className="dashboard-nav">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`dashboard-nav-link ${
                  item.name === "Dashboard" ? "active" : ""
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}

        </nav>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* Main Content */}

      <main className="dashboard-main">

        {/* Top Header */}

        <header className="dashboard-topbar">

          <div>
            <h2>Dashboard</h2>
            <p>Welcome back to TwoHearts!</p>
          </div>

          <div className="dashboard-top-actions">

            <button
              type="button"
              className="notification-btn"
              aria-label="Notifications"
              aria-expanded={showNotifications}
              onClick={() => setShowNotifications((open) => !open)}
            >
              <Bell size={21} />
              {hasUnreadNotifications && <span></span>}
            </button>

            {showNotifications && (
              <section className="user-notification-panel" aria-label="Your notifications">
                <div className="user-notification-heading">
                  <div><h3>Notifications</h3><p>Updates for your TwoHearts account</p></div>
                  <button type="button" onClick={() => setHasUnreadNotifications(false)}>Mark read</button>
                </div>
                {notifications.length ? notifications.map((notification) => (
                  <button
                    className="user-notification-item"
                    type="button"
                    key={notification.id}
                    onClick={() => { setShowNotifications(false); setHasUnreadNotifications(false); navigate(notification.path); }}
                  >
                    <span className="user-notification-dot" />
                    <span><strong>{notification.title}</strong><small>{notification.detail}</small><em>{notification.time}</em></span>
                  </button>
                )) : <p className="user-notification-empty">You’re all caught up. New interests and account updates will appear here.</p>}
              </section>
            )}

            <div className="top-user-menu-wrap">
            <button type="button" className="top-user" aria-expanded={showAccountMenu} aria-haspopup="menu" onClick={() => setShowAccountMenu((open) => !open)}>
              <div className="top-avatar">
                {name.charAt(0).toUpperCase()}
              </div>
              <span>{name}</span>
              <ChevronDown size={16} />
            </button>
            {showAccountMenu && (
              <div className="account-dropdown" role="menu" aria-label="Account actions">
                <Link role="menuitem" to="/register" onClick={() => setShowAccountMenu(false)}><UserPlus size={17} /> Add Account</Link>
                <Link role="menuitem" to="/settings" onClick={() => setShowAccountMenu(false)}><Settings size={17} /> Settings</Link>
                <button role="menuitem" type="button" onClick={() => { setShowAccountMenu(false); handleLogout(); }}><LogOut size={17} /> Logout</button>
              </div>
            )}
            </div>

          </div>

        </header>

        <nav className="dashboard-membership-nav" aria-label="Membership packages">
          <div className="dashboard-membership-label"><strong>Membership packages</strong><span>Choose a plan for your journey</span></div>
          {membershipOptions.map((plan) => (
            <Link className={`dashboard-plan-link plan-${plan.id} ${plan.id === savedPlan ? "selected" : ""}`} to="/membership-plans" key={plan.id}>
              <span className={`dashboard-plan-mark ${plan.id}`} />
              <span className="dashboard-plan-copy"><strong>{plan.name}{plan.id === savedPlan ? " · Your plan" : ""}</strong><small>{plan.price} / {plan.duration}</small></span>
              <ChevronRight size={16} />
            </Link>
          ))}
        </nav>

        {/* Welcome Banner */}

        <section className="welcome-banner">

          <div>
            <span className="welcome-tag">YOUR LOVE JOURNEY</span>

            <h1>Hello, {name} ❤️</h1>

            <p>
              Your perfect life partner might be just one
              connection away. Start exploring today!
            </p>

            <button onClick={() => navigate("/matches")}>
              Explore Matches <ChevronRight size={18} />
            </button>
          </div>

          <div className="welcome-heart">
            <Heart size={100} fill="white" />
          </div>

        </section>

        {/* Statistics */}

        <section className="dashboard-stats">

          <div className="stat-card">
            <div className="stat-icon pink">
              <Heart size={23} />
            </div>
            <div>
              <h2>{matches.length}</h2>
              <p>Recommended Matches</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <Eye size={23} />
            </div>
            <div>
              <h2>—</h2>
              <p>Profile Views · not tracked</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Users size={23} />
            </div>
            <div>
              <h2>—</h2>
              <p>Incoming interests · not tracked</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <MessageCircle size={23} />
            </div>
            <div>
              <h2>{unreadMessageCount}</h2>
              <p>Unread Messages</p>
            </div>
          </div>

        </section>

        {/* Profile Summary */}

        <section className="profile-summary">

          <div className="section-heading">
            <h2>My Profile</h2>
            <Link to="/create-profile">Edit Profile <ChevronRight size={16} /></Link>
          </div>

          <div className="profile-summary-card">

            <div className="profile-summary-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

            <div className="profile-summary-info">

              <h2>{name}</h2>

              <p>
                {profile.profession || "Add your profession"}
              </p>

              <div className="profile-details">

                <span>
                  <MapPin size={16} />
                  {profile.city || "Add city"}
                </span>

                <span>
                  <GraduationCap size={16} />
                  {profile.education || "Add education"}
                </span>

                <span>
                  <Briefcase size={16} />
                  {profile.income || "Add income"}
                </span>

              </div>

            </div>

            <div className="profile-completion">
              <strong>Profile Created</strong>
              <p>Keep your information updated.</p>
            </div>

          </div>

        </section>

        {/* Recommended Matches */}

        <section className="recommended-section">

          <div className="section-heading">
            <div>
              <h2>Recommended Matches</h2>
              <p>Discover profiles you may like.</p>
            </div>

            <Link to="/matches">
              View All <ChevronRight size={16} />
            </Link>
          </div>

          <div className="match-grid">

            {matches.map((person) => (

              <div className="match-card" key={person.id}>

                <div className="match-image">
                  <img src={person.image} alt={person.name} />

                  <button className="match-heart">
                    <Heart size={20} />
                  </button>
                </div>

                <div className="match-info">

                  <h3>{person.name}</h3>

                  <p>{person.age} Years</p>

                  <span>
                    <Briefcase size={14} />
                    {person.profession}
                  </span>

                  <span>
                    <MapPin size={14} />
                    {person.location}
                  </span>

                  <button
                    className="interest-btn"
                    onClick={() => navigate("/matches")}
                  >
                    <Heart size={16} />
                    View Profile
                  </button>

                </div>

              </div>

            ))}

          </div>

        </section>

        {/* Footer */}

        <footer className="dashboard-footer">
          <p>© 2026 TwoHearts. All Rights Reserved.</p>
          <p>Made with ❤️ for beautiful relationships.</p>
        </footer>

      </main>

    </div>
  );
}

export default Dashboard;
