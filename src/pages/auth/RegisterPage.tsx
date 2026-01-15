import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  App,
  Button,
  Card,
  Form,
  Input,
  Select,
  Space,
  Typography,
} from "antd";
import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";

type Gender = "MALE" | "FEMALE" | "OTHER";

type RegisterFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: Gender;
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: RegisterFormValues) => {
    setLoading(true);
    try {
      // Ví dụ backend: POST /auth/register
      // bạn chỉnh field theo BE của bạn (username/email/fullName/gender...)
      const { data: res } = await apiClient.post("/auth/register", {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        gender: values.gender,
      });

      console.log(res);
      message.success("Đăng ký thành công! Vui lòng đăng nhập.");
      navigate("/login", { replace: true });
    } catch (e: any) {
      console.log(e);
      message.error(
        e?.response?.data?.message ?? "Đăng ký thất bại. Vui lòng thử lại!"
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
          styles={{ body: { padding: 28 } }}
          style={{
            borderRadius: 16,
            boxShadow: "0 18px 50px rgba(15, 23, 42, 0.10)",
          }}
        >
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <div style={{ textAlign: "center" }}>
              <Typography.Title level={3} style={{ marginBottom: 4 }}>
                Đăng ký
              </Typography.Title>
              <Typography.Text type="secondary">
                Tạo tài khoản để truy cập hệ thống KTX
              </Typography.Text>
            </div>

            <Form<RegisterFormValues>
              layout="vertical"
              requiredMark={false}
              onFinish={onFinish}
              initialValues={{ gender: undefined }}
            >
              <Form.Item
                label="Họ và tên"
                name="fullName"
                rules={[
                  { required: true, message: "Vui lòng nhập họ và tên!" },
                  { min: 2, message: "Họ và tên quá ngắn!" },
                ]}
              >
                <Input
                  size="large"
                  prefix={<UserOutlined />}
                  placeholder="Nguyễn Văn A"
                  autoComplete="name"
                />
              </Form.Item>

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
                label="Giới tính"
                name="gender"
                rules={[
                  { required: true, message: "Vui lòng chọn giới tính!" },
                ]}
              >
                <Select
                  size="large"
                  placeholder="Chọn giới tính"
                  options={[
                    { value: "MALE", label: "Nam" },
                    { value: "FEMALE", label: "Nữ" },
                  ]}
                />
              </Form.Item>

              <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[
                  { required: true, message: "Vui lòng nhập mật khẩu!" },
                  { min: 6, message: "Mật khẩu tối thiểu 6 ký tự!" },
                ]}
                hasFeedback
              >
                <Input.Password
                  size="large"
                  prefix={<LockOutlined />}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                label="Nhập lại mật khẩu"
                name="confirmPassword"
                dependencies={["password"]}
                hasFeedback
                rules={[
                  { required: true, message: "Vui lòng nhập lại mật khẩu!" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const pw = getFieldValue("password");
                      if (!value || value === pw) return Promise.resolve();
                      return Promise.reject(
                        new Error("Mật khẩu nhập lại không khớp!")
                      );
                    },
                  }),
                ]}
              >
                <Input.Password
                  size="large"
                  prefix={<LockOutlined />}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
              >
                Đăng ký
              </Button>

              <div style={{ textAlign: "center", marginTop: 14 }}>
                <Typography.Text type="secondary">
                  Đã có tài khoản?{" "}
                </Typography.Text>
                <Link to="/login">Đăng nhập</Link>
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
