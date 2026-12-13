import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { Dashboard } from "../../components/Dashboard";

export const AdminHome = () => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "ADMIN" ? (
    <Dashboard />
  ) : (
    <Navigate to="/admin/orders" replace />
  );
};