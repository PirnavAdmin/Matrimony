
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  Heart,
  LayoutDashboard,
  Users,
  UserRoundCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

import { adminLogout } from "../../utils/adminAuth";

function AdminSidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  // Sidebar navigation items
  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Manage Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Manage Profiles",
      path: "/admin/profiles",
      icon: UserRoundCheck,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  // Admin logout
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      adminLogout();
      navigate("/admin/login", { replace: true });
    }
  };

  // Close sidebar after navigation
  const handleNavigation = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* MOBILE MENU BUTTON */}
      <button
        className="admin-mobile-menu"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle admin menu"
      >
        {isOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {/* MOBILE OVERLAY */}
      {isOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${isOpen ? "open" : ""}`}
      >
        {/* LOGO */}
        <Link className="admin-sidebar-logo" to="/admin" onClick={handleNavigation} aria-label="TwoHearts admin dashboard">
          <div className="admin-logo-icon">
            <Heart size={25} fill="currentColor" />
          </div>

          <div>
            <h2>TwoHearts</h2>
            <span>Admin Panel</span>
          </div>
        </Link>

        {/* MENU HEADING */}
        <div className="admin-menu-heading">
          MAIN MENU
        </div>

        {/* NAVIGATION */}
        <nav className="admin-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/admin"}
                onClick={handleNavigation}
                className={({ isActive }) =>
                  `admin-nav-link ${
                    isActive ? "active" : ""
                  }`
                }
              >
                <Icon size={20} />

                <span>{item.name}</span>

                <ChevronRight
                  size={16}
                  className="admin-nav-arrow"
                />
              </NavLink>
            );
          })}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-admin">
            <div className="admin-sidebar-avatar">
              A
            </div>

            <div className="admin-sidebar-admin-info">
              <strong>Admin User</strong>
              <span>Super Admin</span>
            </div>
          </div>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className="admin-sidebar-copyright">
            © 2026 TwoHearts
          </div>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
