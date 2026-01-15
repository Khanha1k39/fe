import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { App, Button, Card, Form, Input, Space, Typography } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { useAppDispatch } from "@/store/hooks";
import apiClient from "@/services/api/axiosService";
import { setCredentials } from "@/store/slices/authSlice";

type LoginFormValues = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();

  const onFinish = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      // Ví dụ backend: POST /auth/login -> { token, user }
      const { data: res } = await apiClient.post("/auth/login", {
        // backend expects username field; gửi email trong trường username
        username: values.email,
        password: values.password,
      });
      console.log(res);

      dispatch(
        setCredentials({
          token: res.data?.token ?? "",
          user: res.data?.user,
          role: res.data?.role ?? "STUDENT",
        })
      );

      message.success("Đăng nhập thành công!");
      // switch (res.data.role) {
      //   case "STUDENT":
      //     console.log(res.data.role);

      //     navigate("/student", { replace: true });
      //     break;
      //   case "STAFF":
      //     navigate("/staff", { replace: true });
      //     break;
      //   case "ADMIN":
      //     navigate("/admin", { replace: true });
      //     break;
      //   default:
      //     navigate("/", { replace: true });
      //     break;
      // }
    } catch (e: any) {
      console.log(e);
      message.error(
        e?.response?.data?.message ?? "Đăng nhập thất bại. Vui lòng thử lại!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 16,
        background:
          "radial-gradient(1200px 600px at 10% 10%, rgba(59,130,246,.18), transparent 55%)," +
          "radial-gradient(900px 500px at 90% 90%, rgba(99,102,241,.18), transparent 55%)," +
          "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Card
          styles={{
            body: { padding: 28 },
          }}
          style={{
            borderRadius: 16,
            boxShadow: "0 18px 50px rgba(15, 23, 42, 0.10)",
          }}
        >
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <div style={{ textAlign: "center" }}>
              <Typography.Title level={3} style={{ marginBottom: 4 }}>
                Đăng nhập
              </Typography.Title>
              <Typography.Text type="secondary">
                Truy cập hệ thống quản lý ký túc xá
              </Typography.Text>
            </div>

            <Form<LoginFormValues>
              layout="vertical"
              requiredMark={false}
              onFinish={onFinish}
              initialValues={{ remember: true }}
            >
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Vui lòng nhập email!" },
                  // { type: "email", message: "Email không hợp lệ!" },
                ]}
              >
                <Input
                  size="large"
                  prefix={<MailOutlined />}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
              >
                <Input.Password
                  size="large"
                  prefix={<LockOutlined />}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </Form.Item>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                {/* <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox>Ghi nhớ đăng nhập</Checkbox>
                </Form.Item>

                <Link to="/forgot-password">Quên mật khẩu?</Link> */}
              </div>

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
              >
                Đăng nhập
              </Button>

              <div style={{ textAlign: "center", marginTop: 14 }}>
                <Typography.Text type="secondary">
                  Chưa có tài khoản?{" "}
                </Typography.Text>
                <Link to="/register">Đăng ký ngay</Link>
              </div>
            </Form>

            <Typography.Text
              type="secondary"
              style={{ textAlign: "center", display: "block", fontSize: 12 }}
            >
              © {new Date().getFullYear()} KTX Portal • HUST
            </Typography.Text>
          </Space>
        </Card>
      </div>
    </div>
  );
}
