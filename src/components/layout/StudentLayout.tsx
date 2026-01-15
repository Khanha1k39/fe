import { Outlet, useLocation, useNavigate } from "react-router-dom";
import type { MenuProps } from "antd";
import { Button } from "antd";
import {
  DashboardOutlined,
  HomeOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  NotificationOutlined,
  QuestionCircleOutlined,
  UserOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import AppLayout from "./Layout";

const STUDENT_BASE = "/student";

const studentMenuItems: MenuProps["items"] = [
  // Đăng ký phòng + thanh toán tiền phòng (VNPay) thường nằm trong flow này
  { key: "register-room", icon: <HomeOutlined />, label: "Đăng ký phòng" },

  // Phòng của tôi
  { key: "my-room", icon: <HomeOutlined />, label: "Phòng của tôi" },

  // Tiền phòng (invoice + lịch sử thanh toán)
  { key: "room-fee", icon: <FileTextOutlined />, label: "Tiền phòng" },

  // Tiền điện theo phòng (student thanh toán)
  {
    key: "electricity-bills",
    icon: <ThunderboltOutlined />,
    label: "Hóa đơn điện",
  },

  { key: "announcements", icon: <NotificationOutlined />, label: "Thông báo" },
  // { key: "account", icon: <UserOutlined />, label: "Tài khoản" },
  // { key: "help", icon: <QuestionCircleOutlined />, label: "Trợ giúp" },
];

function getSelectedKey(pathname: string) {
  if (pathname === STUDENT_BASE || pathname === `${STUDENT_BASE}/`)
    return "register-room";

  const part = pathname.replace(`${STUDENT_BASE}/`, "").split("/")[0];
  const allowed = new Set([
    "dashboard",
    "register-room",
    "my-room",
    "room-fee",
    "electricity-bills",
    "announcements",
    "account",
    "help",
  ]);

  return allowed.has(part) ? part : "register-room";
}

export default function StudentLayout() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const selectedKey = getSelectedKey(pathname);

  return (
    <AppLayout
      menuItems={studentMenuItems}
      selectedKey={selectedKey}
      onMenuClick={(key) => nav(`${STUDENT_BASE}/${key}`)}
      headerActions={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => nav("/student/register-room")}
        >
          Đăng ký phòng
        </Button>
      }
    >
      <Outlet />
    </AppLayout>
  );
}
