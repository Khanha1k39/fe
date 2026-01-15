import { useMemo, useState } from "react";
import {
  Layout,
  Menu,
  Button,
  Avatar,
  Dropdown,
  Space,
  Typography,
} from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  HomeOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { persistor } from "@/store";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "@/store/slices/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import useApp from "antd/es/app/useApp";

const { Header, Sider, Content } = Layout;

type Props = {
  children: React.ReactNode;
  selectedKey?: string;
  onMenuClick?: (key: string) => void;
};

export default function AppLayout({
  children,
  selectedKey = "account",
  onMenuClick,
  menuItems,
}: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // const menuItems = useMemo(
  //   () => [
  //     { key: "account", icon: <UserOutlined />, label: "Thông tin tài khoản" },
  //     { key: "residence", icon: <HomeOutlined />, label: "Thông tin lưu trú" },
  //     {
  //       key: "registrations",
  //       icon: <FileTextOutlined />,
  //       label: "Đơn đăng ký phòng",
  //     },
  //     { key: "help", icon: <QuestionCircleOutlined />, label: "Trợ giúp" },
  //   ],
  //   []
  // );

  const userMenu = [
    // { key: "profile", label: "Hồ sơ" },
    { key: "logout", label: "Đăng xuất" },
  ];
  const handleLogout = async () => {
    // 1) clear redux state
    dispatch(logout());

    // 2) clear persisted storage (quan trọng để reload không tự login lại)
    await persistor.purge();

    // 3) chuyển về login
    navigate("/login", { replace: true });
  };
  const auth = useAppSelector((state) => state.auth);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        trigger={null}
        width={240}
        style={{ background: "#fff", borderRight: "1px solid #f0f0f0" }}
      >
        {/* Logo / Brand */}
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            gap: 12,
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "#e60023",
            }}
          />
          {!collapsed && (
            <div style={{ lineHeight: 1.1 }}>
              <Typography.Text strong>ĐẠI HỌC BÁCH KHOA HÀ NỘI</Typography.Text>
              <div style={{ fontSize: 12, color: "#888" }}>
                HUST Dorm System
              </div>
            </div>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ borderRight: 0, paddingTop: 8 }}
          onClick={(e) => onMenuClick?.(e.key)}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Space>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((v) => !v)}
            />
          </Space>

          <Space>
            <Dropdown
              menu={{
                items: userMenu,
                onClick: ({ key }) => {
                  if (key === "logout") {
                    handleLogout();
                  }
                },
              }}
              trigger={["click"]}
            >
              <Space style={{ cursor: "pointer" }}>
                <Avatar icon={<UserOutlined />} />
                <div style={{ lineHeight: 1.1 }}>
                  <div style={{ fontSize: 12, color: "#888" }}>Xin chào</div>
                  <Typography.Text strong>
                    {auth?.user?.fullName}
                  </Typography.Text>
                </div>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content style={{ padding: 16, background: "#f5f7fb" }}>
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 16,
              minHeight: "calc(100vh - 64px - 32px)",
              border: "1px solid #f0f0f0",
            }}
          >
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
