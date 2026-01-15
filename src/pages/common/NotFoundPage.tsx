import { Button, Result } from "antd";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@store";

type Role = "STAFF" | "STUDENT" | "ADMIN" | string;

function getHomeByRole(role?: Role) {
  console.log(role);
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

const NotFoundPage = () => {
  const role = useSelector((s: RootState) => s.auth.user?.role) as
    | Role
    | undefined;

  const homePath = getHomeByRole(role);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-10 bg-slate-50">
      <Result
        status="404"
        title="404"
        subTitle="Trang bạn tìm không tồn tại."
        extra={
          <Button type="primary">
            <Link to={homePath}>Quay về trang chủ</Link>
          </Button>
        }
      />
    </div>
  );
};

export default NotFoundPage;
