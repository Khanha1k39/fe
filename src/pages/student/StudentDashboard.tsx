import { useMemo, useState } from "react";
import { Button, Card, Col, List, Row, Space, Tag, Typography } from "antd";
import {
  HomeOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  NotificationOutlined,
  RightOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

type RegistrationWindow = {
  semesterName: string;
  regStartAt: string;
  regEndAt: string;
  status: "OPEN" | "CLOSED";
};

type Residence = {
  buildingName: string;
  roomNumber: string;
  bedCode: string;
  semesterName: string;
  contractStatus: "ACTIVE" | "EXPIRED";
};

type RoomFeeInvoice = {
  id: number;
  semesterName: string;
  amount: number;
  status: "UNPAID" | "PAID";
  dueAt: string;
};

type ElectricityBill = {
  id: number;
  month: number;
  year: number;
  amount: number;
  status: "UNPAID" | "PAID_VNPAY" | "PAID_CASH";
};

type Announcement = {
  id: number;
  title: string;
  createdAt: string;
  read: boolean;
};

/** ===== MOCK DATA ===== */
const MOCK_REG: RegistrationWindow = {
  semesterName: "Kỳ 2 năm 2025",
  regStartAt: dayjs().subtract(1, "day").hour(8).minute(0).toISOString(),
  regEndAt: dayjs().add(2, "day").hour(23).minute(59).toISOString(),
  status: "OPEN",
};

const MOCK_RESIDENCE: Residence = {
  buildingName: "Tòa A",
  roomNumber: "201",
  bedCode: "B2",
  semesterName: "Kỳ 1 năm 2025",
  contractStatus: "ACTIVE",
};

const MOCK_ROOM_FEE: RoomFeeInvoice[] = [
  {
    id: 7001,
    semesterName: "Kỳ 1 năm 2025",
    amount: 1_800_000,
    status: "PAID",
    dueAt: dayjs().subtract(25, "day").toISOString(),
  },
  {
    id: 7002,
    semesterName: "Kỳ 2 năm 2025",
    amount: 1_800_000,
    status: "UNPAID",
    dueAt: dayjs().add(5, "day").toISOString(),
  },
];

const MOCK_ELECTRICITY: ElectricityBill[] = [
  { id: 9001, month: 11, year: 2025, amount: 105_000, status: "PAID_VNPAY" },
  { id: 9002, month: 12, year: 2025, amount: 140_000, status: "UNPAID" },
];

const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: "Thông báo bảo trì điện ngày mai",
    createdAt: dayjs().subtract(2, "hour").toISOString(),
    read: false,
  },
  {
    id: 2,
    title: "Mở đợt đăng ký phòng kỳ mới",
    createdAt: dayjs().subtract(1, "day").toISOString(),
    read: true,
  },
  {
    id: 3,
    title: "Nhắc nộp tiền phòng trước hạn",
    createdAt: dayjs().subtract(3, "day").toISOString(),
    read: false,
  },
];

const money = (v: number) => `${v.toLocaleString("vi-VN")} VND`;

export default function StudentDashboardPageMock() {
  const nav = useNavigate();

  const [announcements, setAnnouncements] = useState(MOCK_ANNOUNCEMENTS);

  const unreadCount = useMemo(
    () => announcements.filter((a) => !a.read).length,
    [announcements]
  );

  const unpaidRoomFee = useMemo(
    () => MOCK_ROOM_FEE.filter((x) => x.status === "UNPAID"),
    []
  );

  const unpaidElectricity = useMemo(
    () => MOCK_ELECTRICITY.filter((x) => x.status === "UNPAID"),
    []
  );

  return (
    <div style={{ padding: 16 }}>
      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        <div>
          <Typography.Title level={4} style={{ margin: 0 }}>
            Dashboard
          </Typography.Title>
          <Typography.Text type="secondary">
            Tổng quan nhanh cho sinh viên (mock data)
          </Typography.Text>
        </div>

        {/* TOP STATS */}
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12} lg={6}>
            <Card style={{ borderRadius: 16 }}>
              <Space align="start">
                <HomeOutlined style={{ fontSize: 18 }} />
                <Space direction="vertical" size={2}>
                  <Typography.Text type="secondary">
                    Phòng hiện tại
                  </Typography.Text>
                  <Typography.Text strong>
                    {MOCK_RESIDENCE.buildingName} • {MOCK_RESIDENCE.roomNumber}{" "}
                    • {MOCK_RESIDENCE.bedCode}
                  </Typography.Text>
                  <Tag
                    color={
                      MOCK_RESIDENCE.contractStatus === "ACTIVE"
                        ? "green"
                        : "default"
                    }
                  >
                    {MOCK_RESIDENCE.contractStatus === "ACTIVE"
                      ? "Hợp đồng còn hiệu lực"
                      : "Hết hiệu lực"}
                  </Tag>
                </Space>
              </Space>
            </Card>
          </Col>

          <Col xs={24} md={12} lg={6}>
            <Card style={{ borderRadius: 16 }}>
              <Space align="start">
                <FileTextOutlined style={{ fontSize: 18 }} />
                <Space direction="vertical" size={2}>
                  <Typography.Text type="secondary">
                    Tiền phòng chưa trả
                  </Typography.Text>
                  <Typography.Text strong>
                    {unpaidRoomFee.length} hóa đơn
                  </Typography.Text>
                  <Typography.Text type="secondary">
                    Tổng:{" "}
                    {money(unpaidRoomFee.reduce((s, x) => s + x.amount, 0))}
                  </Typography.Text>
                  <Button size="small" onClick={() => nav("/student/room-fee")}>
                    Xem tiền phòng <RightOutlined />
                  </Button>
                </Space>
              </Space>
            </Card>
          </Col>

          <Col xs={24} md={12} lg={6}>
            <Card style={{ borderRadius: 16 }}>
              <Space align="start">
                <ThunderboltOutlined style={{ fontSize: 18 }} />
                <Space direction="vertical" size={2}>
                  <Typography.Text type="secondary">
                    Hóa đơn điện chưa trả
                  </Typography.Text>
                  <Typography.Text strong>
                    {unpaidElectricity.length} hóa đơn
                  </Typography.Text>
                  <Typography.Text type="secondary">
                    Tổng:{" "}
                    {money(unpaidElectricity.reduce((s, x) => s + x.amount, 0))}
                  </Typography.Text>
                  <Button
                    size="small"
                    onClick={() => nav("/student/electricity-bills")}
                  >
                    Xem hóa đơn điện <RightOutlined />
                  </Button>
                </Space>
              </Space>
            </Card>
          </Col>

          <Col xs={24} md={12} lg={6}>
            <Card style={{ borderRadius: 16 }}>
              <Space align="start">
                <NotificationOutlined style={{ fontSize: 18 }} />
                <Space direction="vertical" size={2}>
                  <Typography.Text type="secondary">
                    Thông báo chưa đọc
                  </Typography.Text>
                  <Typography.Text strong>
                    {unreadCount} thông báo
                  </Typography.Text>
                  <Button
                    size="small"
                    onClick={() => nav("/student/announcements")}
                  >
                    Xem thông báo <RightOutlined />
                  </Button>
                </Space>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* MIDDLE */}
        <Row gutter={[16, 16]}>
          {/* REGISTRATION WINDOW */}
          <Col xs={24} lg={12}>
            <Card
              style={{ borderRadius: 16 }}
              title={
                <Space>
                  <HomeOutlined />
                  <span>Đợt đăng ký phòng</span>
                </Space>
              }
              extra={
                <Button
                  type="primary"
                  onClick={() => nav("/student/register-room")}
                >
                  Vào đăng ký
                </Button>
              }
            >
              <Space direction="vertical" size={6} style={{ width: "100%" }}>
                <Typography.Text>
                  Kỳ: <b>{MOCK_REG.semesterName}</b>
                </Typography.Text>
                <Typography.Text>
                  Thời gian:{" "}
                  <b>
                    {dayjs(MOCK_REG.regStartAt).format("DD/MM/YYYY HH:mm")} →{" "}
                    {dayjs(MOCK_REG.regEndAt).format("DD/MM/YYYY HH:mm")}
                  </b>
                </Typography.Text>
                <Tag color={MOCK_REG.status === "OPEN" ? "green" : "default"}>
                  {MOCK_REG.status === "OPEN" ? "Đang mở" : "Đã đóng"}
                </Tag>
                <Typography.Text type="secondary">
                  Gợi ý: Nếu bạn đang giữ chỗ (HOLD), nhớ thanh toán VNPay trước
                  khi hết hạn.
                </Typography.Text>
              </Space>
            </Card>
          </Col>

          {/* RESIDENCE / CONTRACT */}
          <Col xs={24} lg={12}>
            <Card
              style={{ borderRadius: 16 }}
              title={
                <Space>
                  <FileTextOutlined />
                  <span>Thông tin ở / Hợp đồng</span>
                </Space>
              }
              extra={
                <Button onClick={() => nav("/student/residence")}>
                  Xem chi tiết <RightOutlined />
                </Button>
              }
            >
              <Space direction="vertical" size={6} style={{ width: "100%" }}>
                <Typography.Text>
                  Tòa: <b>{MOCK_RESIDENCE.buildingName}</b>
                </Typography.Text>
                <Typography.Text>
                  Phòng: <b>{MOCK_RESIDENCE.roomNumber}</b> • Giường:{" "}
                  <b>{MOCK_RESIDENCE.bedCode}</b>
                </Typography.Text>
                <Typography.Text>
                  Kỳ ở hiện tại: <b>{MOCK_RESIDENCE.semesterName}</b>
                </Typography.Text>
                <Tag
                  color={
                    MOCK_RESIDENCE.contractStatus === "ACTIVE"
                      ? "green"
                      : "default"
                  }
                >
                  {MOCK_RESIDENCE.contractStatus === "ACTIVE"
                    ? "ACTIVE"
                    : "EXPIRED"}
                </Tag>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* BOTTOM: ANNOUNCEMENTS */}
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <Card
              style={{ borderRadius: 16 }}
              title={
                <Space>
                  <NotificationOutlined />
                  <span>Thông báo mới</span>
                </Space>
              }
              extra={
                <Button onClick={() => nav("/student/announcements")}>
                  Xem tất cả <RightOutlined />
                </Button>
              }
            >
              <List
                dataSource={announcements.slice(0, 5)}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button
                        size="small"
                        key="read"
                        onClick={() =>
                          setAnnouncements((prev) =>
                            prev.map((x) =>
                              x.id === item.id ? { ...x, read: true } : x
                            )
                          )
                        }
                      >
                        Đánh dấu đã đọc
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          {!item.read && <Tag color="red">Mới</Tag>}
                          <Typography.Text strong>{item.title}</Typography.Text>
                        </Space>
                      }
                      description={dayjs(item.createdAt).format(
                        "DD/MM/YYYY HH:mm"
                      )}
                    />
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        </Row>
      </Space>
    </div>
  );
}
