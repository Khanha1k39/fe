import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { type ReactNode } from "react";

type Props = {
  allow: Array<"ADMIN" | "STUDENT" | "STAFF">;
  children?: ReactNode;
};

export default function RequireRole({ allow, children }: Props) {
  const role = useAppSelector((s) => s.auth.user?.role) as
    | Props["allow"][number]
    | undefined;

  console.log(allow, role);

  if (!role) return <Navigate to="/login" replace />;
  if (!allow.includes(role)) return <Navigate to="/403" replace />;

  return children ? <>{children}</> : <Outlet />;
}
