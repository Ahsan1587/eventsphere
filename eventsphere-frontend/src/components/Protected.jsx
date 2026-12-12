import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Protected({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <div className="container section"><h2>Access Denied</h2><p className="muted">You are not allowed to view this page.</p></div>;
  return children;
}
