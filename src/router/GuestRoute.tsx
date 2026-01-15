import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";

const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  STAFF: "/staff",
  STUDENT: "/student",
};

export default function GuestRoute() {
  const { token, user } = useAppSelector((s) => s.auth);
  if (token) {
    const role = user?.role;
    const to = role && ROLE_HOME[role] ? ROLE_HOME[role] : "/";
    return <Navigate to={to} replace />;
  }

  return <Outlet />;
}
