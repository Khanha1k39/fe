import { Button, Result } from "antd";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@store";

type Role = "STAFF" | "STUDENT" | "ADMIN" | string;

function getHomeByRole(role?: Role) {
  switch (role) {
    case "STAFF":
      return "/staff";
    case "STUDENT":
      return "/student";
    case "ADMIN":
      return "/admin";
    default:
      return "/"; // guest hoặc role lạ
  }
}

const ForbiddenPage = () => {
  const role = useSelector((s: RootState) => s.auth.user?.role) as
    | Role
    | undefined;

  const homePath = getHomeByRole(role);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-10 bg-slate-50">
      <Result
        status="403"
        title="403"
        subTitle="Bạn không có quyền truy cập trang này."
        extra={
          <Button type="primary">
            <Link to={homePath}>Quay về trang chủ</Link>
          </Button>
        }
      />
    </div>
  );
};

export default ForbiddenPage;
