
import { Navigate } from "react-router-dom";

// Protects dashboard routes from unauthenticated users.
function ProtectedRoute({ allowedRole, children }) {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("userRole");

  // Redirect users to login if they are not authenticated.
  if (!token || !userRole) {
    return <Navigate to="/login" replace />;
  }

  // Prevent users from accessing another role's dashboard.
  if (userRole !== allowedRole) {
    const dashboardRoutes = {
      SUPER_ADMIN: "/super-admin/dashboard",
      HR: "/hr/dashboard",
      EMPLOYEE: "/employee/dashboard",
      CANDIDATE: "/candidate/dashboard",
    };

    return (
      <Navigate
        to={dashboardRoutes[userRole] || "/login"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
