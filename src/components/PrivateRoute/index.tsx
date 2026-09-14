import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/authContext";

const rule = import.meta.env.VITE_ROLE;

export function PrivateRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly) {
    const rules = (user?.rule as Array<{ name?: string }> | undefined) ?? [];
    const isAdmin = rules.some((r) => r.name === rule);

    if (!isAdmin) {
      return <Navigate to="/" replace />;
    }
  }

  return <Outlet />;
}