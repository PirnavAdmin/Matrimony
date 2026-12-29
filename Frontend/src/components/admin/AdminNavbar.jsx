
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Menu, Search, Users, UserCheck, Flag, Check, ChevronDown, Settings, LogOut } from "lucide-react";
import { adminLogout } from "../../utils/adminAuth";

function AdminNavbar({ openSidebar }) {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unread, setUnread] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifications = [
    { id: 1, title: "New member joined", detail: "A new member registered today.", time: "10 min ago", path: "/admin/users", icon: Users },
    { id: 2, title: "Profiles need review", detail: "There are profiles waiting for approval.", time: "30 min ago", path: "/admin/profiles", icon: UserCheck },
    { id: 3, title: "New report received", detail: "A member report is ready to review.", time: "1 hour ago", path: "/admin/users", icon: Flag },
  ];

  const handleLogout = () => {
    adminLogout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <header className="admin-navbar">
      <div className="admin-navbar-left">
        <button
          className="admin-menu-toggle"
          onClick={openSidebar}
          aria-label="Open menu"
        >
          <Menu size={23} />
        </button>

        <div className="admin-navbar-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search anything..."
          />
        </div>
      </div>

      <div className="admin-navbar-right">
        <div className="admin-notification-wrap">
          <button
            type="button"
            className="admin-notification"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((open) => !open)}
          >
            <Bell size={21} />
            {unread && <span />}
          </button>
          {showNotifications && (
            <section className="admin-notification-panel" aria-label="Recent notifications">
              <div className="admin-notification-heading">
                <div><h3>Notifications</h3><p>Recent admin activity</p></div>
                <button type="button" onClick={() => setUnread(false)}><Check size={14} /> Mark all read</button>
              </div>
              {notifications.map(({ id, title, detail, time, path, icon: Icon }) => (
                <button
                  className="admin-notification-item"
                  type="button"
                  key={id}
                  onClick={() => { setShowNotifications(false); setUnread(false); navigate(path); }}
                >
                  <span className="admin-notification-icon"><Icon size={17} /></span>
                  <span className="admin-notification-copy"><strong>{title}</strong><span>{detail}</span><small>{time}</small></span>
                </button>
              ))}
            </section>
          )}
        </div>

        <div className="admin-profile-wrap">
          <button
            type="button"
            className="admin-navbar-user"
            aria-expanded={showProfileMenu}
            aria-label="Administrator profile menu"
            onClick={() => setShowProfileMenu((open) => !open)}
          >
            <span className="admin-avatar small">A</span>
            <span className="admin-navbar-user-details"><strong>Administrator</strong><small>Super Admin</small></span>
            <ChevronDown size={16} />
          </button>
          {showProfileMenu && (
            <div className="admin-profile-menu">
              <button type="button" onClick={() => { setShowProfileMenu(false); navigate("/admin/settings"); }}><Settings size={16} /> Settings</button>
              <button type="button" onClick={handleLogout}><LogOut size={16} /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;
