import { Outlet, useLocation, useNavigate } from "react-router-dom";
import type { MenuProps } from "antd";
import { Button } from "antd";
import {
  DashboardOutlined,
  ThunderboltOutlined,
  NotificationOutlined,
  QuestionCircleOutlined,
  PlusOutlined,
  CalendarOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import AppLayout from "./Layout";

const STAFF_BASE = "/staff";

const staffMenuItems: MenuProps["items"] = [
  { key: "dashboard", icon: <DashboardOutlined />, label: "Thống kê" },
  {
    key: "open-registration",
    icon: <CalendarOutlined />,
    label: "Mở đợt đăng ký phòng",
  },
  // ✅ đổi tên + thêm item thu tiền điện
  { key: "billing", icon: <ThunderboltOutlined />, label: "Tạo hóa đơn điện" },
  {
    key: "collect-electricity",
    icon: <DollarOutlined />,
    label: "Quản lý tiền điện",
  },

  { key: "announcements", icon: <NotificationOutlined />, label: "Thông báo" },
];

function getSelectedKey(pathname: string) {
  if (pathname === STAFF_BASE || pathname === `${STAFF_BASE}/`)
    return "dashboard";

  const part = pathname.replace(`${STAFF_BASE}/`, "").split("/")[0];
  const allowed = new Set([
    "dashboard",
    "open-registration",
    "billing",
    "collect-electricity", // ✅ mới
    "announcements",
    "help",
  ]);

  return allowed.has(part) ? part : "dashboard";
}

export default function StaffLayout() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const selectedKey = getSelectedKey(pathname);

  return (
    <AppLayout
      menuItems={staffMenuItems}
      selectedKey={selectedKey}
      onMenuClick={(key) => nav(`${STAFF_BASE}/${key}`)}
      headerActions={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => nav("/staff/billing")}
        >
          Tạo hóa đơn điện
        </Button>
      }
    >
      <Outlet />
    </AppLayout>
  );
}
