
import { Navigate, Outlet } from "react-router-dom";
import { isAdminAuthenticated } from "../../utils/adminAuth";

function ProtectedAdminRoute() {
  const isAuthenticated = isAdminAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedAdminRoute;
