import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Search,
  MessageCircle,
  Bell,
  Settings,
  LogOut,
  Heart,
} from "lucide-react";

function AppLayout() {
  const navigate = useNavigate();
  const savedUser = JSON.parse(localStorage.getItem("twoheartsUser") || "{}");
  const fullName = savedUser.fullName || "User";
  const initial = fullName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("twoheartsUser");
    localStorage.removeItem("twoheartsProfile");
    navigate("/login", { replace: true });
  };

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={19} /> },
    { to: "/create-profile", label: "My Profile", icon: <User size={19} /> },
    { to: "/matches", label: "Find Matches", icon: <Search size={19} /> },
    { to: "/messages", label: "Messages", icon: <MessageCircle size={19} /> },
    { to: "/notifications", label: "Notifications", icon: <Bell size={19} /> },
    { to: "/settings", label: "Settings", icon: <Settings size={19} /> },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#faf6f7" }}>
      {/* Fixed Left Sidebar */}
      <aside
        style={{
          width: "250px",
          minWidth: "250px",
          background: "#fff",
          borderRight: "1px solid #f0e2e6",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 16px",
          position: "sticky",
          top: 0,
          height: "100vh",
          boxSizing: "border-box",
        }}
      >
        <div>
          {/* Brand Logo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "20px",
              fontWeight: "700",
              color: "#e84c78",
              marginBottom: "24px",
              paddingLeft: "8px",
            }}
          >
            <Heart fill="#e84c78" color="#e84c78" size={24} />
            TwoHearts
          </div>

          {/* User Info */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: "24px",
              paddingBottom: "16px",
              borderBottom: "1px solid #f2e6ea",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                background: "#c93b63",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: "700",
                marginBottom: "8px",
              }}
            >
              {initial}
            </div>
            <strong style={{ fontSize: "15px", color: "#222" }}>{fullName}</strong>
            <span style={{ fontSize: "12px", color: "#e84c78" }}>
              {savedUser.membershipPlan ? `${savedUser.membershipPlan} Member` : "Member"}
            </span>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "14px",
                  fontWeight: isActive ? "600" : "500",
                  color: isActive ? "#e84c78" : "#444",
                  background: isActive ? "#fdeef2" : "transparent",
                })}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: "transparent",
            color: "#666",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* Main Content Area (Right Side) */}
      <main style={{ flex: 1, padding: "24px", overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;