
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateProfile from "./pages/CreateProfile";
import Dashboard from "./pages/Dashboard";
import Matches from "./pages/Matches";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import AdminLogin from "./pages/admin/AdminLogin";
import ProtectedAdminRoute from "./components/admin/ProtectedAdminRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageProfiles from "./pages/admin/ManageProfiles";
import AdminSettings from "./pages/admin/AdminSettings";
import MembershipPlans from "./pages/admin/MembershipPlans";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create-profile" element={<CreateProfile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/membership-plans" element={<MembershipPlans />} />
        <Route path="/settings" element={<Settings />} />

{/* Admin Login */}
<Route path="/admin/login" element={<AdminLogin />} />

{/* Protected Admin Routes */}
<Route element={<ProtectedAdminRoute />}>
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/admin/users" element={<ManageUsers />} />
  <Route path="/admin/profiles" element={<ManageProfiles />} />
  <Route path="/admin/settings" element={<AdminSettings />} />
</Route>

        

        {/* 404 Page */}
        <Route
          path="*"
          element={
            <div style={{ padding: "50px", textAlign: "center" }}>
              <h1>404 - Page Not Found</h1>
              <Link to="/">Go to Home</Link>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
