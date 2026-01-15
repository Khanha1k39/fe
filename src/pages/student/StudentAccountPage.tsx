import React from "react";
import { Card, Typography, Space, Row, Col, Tag, Divider } from "antd";
import {
  UserOutlined,
  IdcardOutlined,
  PhoneOutlined,
  MailOutlined,
  HomeOutlined,
  CalendarOutlined,
  ApartmentOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

type StudentInfo = {
  studentCode: string;
  fullName: string;
  gender: "Nam" | "Nữ";
  dateOfBirth: string;

  phone: string;
  email: string;

  building: string;
  roomNumber: string;
  semester: string;
  stayFrom: string;
  stayTo: string;
  contractStatus: "ACTIVE" | "EXPIRED";
};

export default function StudentAccountPage() {
  // hardcode demo
  const student: StudentInfo = {
    studentCode: "20201234",
    fullName: "Nguyễn Văn A",
    gender: "Nam",
    dateOfBirth: "15/08/2002",

    phone: "0987 654 321",
    email: "nguyenvana@student.hust.edu.vn",

    building: "Tòa A",
    roomNumber: "105",
    semester: "HK1 2025-2026",
    stayFrom: "01/09/2025",
    stayTo: "31/01/2026",
    contractStatus: "ACTIVE",
  };

  const InfoRow = ({
    icon,
    label,
    value,
  }: {
    icon: React.ReactNode;
    label: string;
    value?: React.ReactNode;
  }) => (
    <Space align="start">
      <div style={{ fontSize: 18, marginTop: 2 }}>{icon}</div>
      <div>
        <Text type="secondary">{label}</Text>
        <div>
          <Text strong>{value ?? "--"}</Text>
        </div>
      </div>
    </Space>
  );

  return (
    <div style={{ padding: 16 }}>
      <Card style={{ borderRadius: 16 }}>
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Title level={4} style={{ margin: 0 }}>
            Tài khoản sinh viên
          </Title>

          {/* Thông tin sinh viên */}
          <Card type="inner" title="Thông tin cá nhân">
            <Row gutter={[24, 16]}>
              <Col xs={24} md={12}>
                <InfoRow
                  icon={<IdcardOutlined />}
                  label="Mã sinh viên"
                  value={student.studentCode}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<UserOutlined />}
                  label="Họ và tên"
                  value={student.fullName}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<UserOutlined />}
                  label="Giới tính"
                  value={student.gender}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<CalendarOutlined />}
                  label="Ngày sinh"
                  value={student.dateOfBirth}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<PhoneOutlined />}
                  label="Số điện thoại"
                  value={student.phone}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<MailOutlined />}
                  label="Email"
                  value={student.email}
                />
              </Col>
            </Row>
          </Card>

          {/* Thông tin lưu trú */}
          <Card type="inner" title="Thông tin lưu trú">
            <Row gutter={[24, 16]}>
              <Col xs={24} md={12}>
                <InfoRow
                  icon={<ApartmentOutlined />}
                  label="Tòa nhà"
                  value={student.building}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<HomeOutlined />}
                  label="Phòng"
                  value={student.roomNumber}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<CalendarOutlined />}
                  label="Học kỳ"
                  value={student.semester}
                />
              </Col>

              <Col xs={24} md={12}>
                <InfoRow
                  icon={<CalendarOutlined />}
                  label="Thời gian ở"
                  value={`${student.stayFrom} – ${student.stayTo}`}
                />
              </Col>

              <Col xs={24} md={12}>
                <Space align="start">
                  <div style={{ fontSize: 18, marginTop: 2 }}>
                    <IdcardOutlined />
                  </div>
                  <div>
                    <Text type="secondary">Trạng thái hợp đồng</Text>
                    <div>
                      {student.contractStatus === "ACTIVE" ? (
                        <Tag color="green">Đang hiệu lực</Tag>
                      ) : (
                        <Tag color="red">Hết hạn</Tag>
                      )}
                    </div>
                  </div>
                </Space>
              </Col>
            </Row>
          </Card>

          <Divider />

          <Text type="secondary">
            * Nếu thông tin có sai sót, vui lòng liên hệ Ban quản lý ký túc xá
            để được hỗ trợ.
          </Text>
        </Space>
      </Card>
    </div>
  );
}
