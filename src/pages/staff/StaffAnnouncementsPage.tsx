import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Divider,
  Input,
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Tag,
  Typography,
  theme,
} from "antd";
import { SendOutlined } from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";
import type { ApiResponse, SemesterDto } from "@/types/common";
import type { RoomDTO } from "./OpenRegistration.tsx/OpenRegistrationPage";

const { Title, Text } = Typography;
const { TextArea } = Input;

type Scope = "ROOM" | "ALL";

type SemesterLite = {
  id: number;
  code: string; // "20261"
  name: string; // "HK1 2025-2026"
  current: boolean;
};

type RoomLite = {
  id: number;
  roomNumber: string;
  occupiedCount: number; // mock: số SV đang ở
};

type Recipient = {
  roomNumber: string;
  studentCode: string;
  fullName: string;
  email: string;
  status: "ACTIVE" | "INACTIVE";
};
async function getActiveSemesters() {
  const res = await apiClient.get<ApiResponse<SemesterDto[]>>(
    "/semesters/active"
  );
  return res.data;
}

async function getRoomsOfSemesters(id) {
  const res = await apiClient.get<ApiResponse<RoomDTO[]>>(
    `/room-semester-stats?semesterId=${id}`
  );
  return res.data;
}

export default function StaffSendAnnouncementPage() {
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const [semesterId, setSemesterId] = useState<number>();
  const [rooms, setRooms] = useState([]);
  const [scope, setScope] = useState<Scope>("ROOM");
  const [selectedRoom, setSelectedRoom] = useState<string>();

  const [subject, setSubject] = useState<string>("");
  const [content, setContent] = useState<string>("");

  const [sending, setSending] = useState(false);
  const [semesters, setSemesters] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await getActiveSemesters();
        if (!res.success) {
          message.error(res.message || "Không tải được danh sách học kỳ");
          return;
        }
        const data = res.data || [];
        setSemesters(data);
        setSemesterId(data[0]?.id);
      } catch (err: any) {
        message.error(
          err?.response?.data?.message || err?.message || "Lỗi tải học kỳ"
        );
      }
    })();
  }, []);

  useEffect(() => {
    if (!semesterId) {
      setRooms([]); // optional: reset khi chưa chọn học kỳ
      return;
    }

    let cancelled = false;

    const fetchRooms = async () => {
      try {
        const res = await getRoomsOfSemesters(semesterId);

        if (cancelled) return;

        if (!res.success) {
          message.error(res.message || "Không tải được danh sách phòng");
          return;
        }

        setRooms(res.data || []);
      } catch (err: any) {
        if (cancelled) return;

        message.error(
          err?.response?.data?.message || err?.message || "Lỗi tải học kỳ"
        );
      }
    };

    fetchRooms();

    return () => {
      cancelled = true;
    };
  }, [semesterId]);

  const selectedSemester = useMemo(
    () => semesters.find((s) => s.id === semesterId),
    [semesterId, semesters]
  );

  const roomOptions = useMemo(
    () =>
      rooms.map((r) => ({
        value: r.roomId,
        label: `${r.roomNumber} ${
          r.roomTypeCapacity - r.available > 0
            ? `(đang ở: ${r.roomTypeCapacity - r.available})`
            : "(trống)"
        }`,
      })),
    [rooms]
  );

  const roomCount = scope === "ROOM" ? (selectedRoom ? 1 : 0) : rooms.length;
  const getOccupiedRoom = (id) => {
    const room = rooms.find((room) => room.roomNumber == id);
    return room?.roomTypeCapacity - room?.available;
  };
  const recipientsCount = useMemo(() => {
    if (!rooms || !selectedRoom) {
      return 0;
    }
    if (scope === "ROOM") {
      return getOccupiedRoom(selectedRoom);
    }
    return rooms.reduce(
      (sum, r) => sum + getOccupiedRoom(r.roomNumber) ?? 0,
      0
    );
  }, [scope, selectedRoom, rooms]);

  const canSend =
    !!semesterId &&
    subject.trim().length > 0 &&
    content.trim().length > 0 &&
    recipientsCount > 0;

  const onSend = async () => {
    if (!canSend) return;

    try {
      setSending(true);

      const payload: any = {
        semesterId,
        subject: subject.trim(),
        message: content.trim(),
        action: scope,
      };
      if (scope === "ROOM") payload.roomNumber = selectedRoom;

      await apiClient.post("/mail/gmail-api/send", payload);

      message.success(
        `Đã gửi thông báo "${payload.subject}" đến ${recipientsCount} .`
      );

      setSubject("");
      setContent("");
    } catch (err: any) {
      message.error(err?.message || "Gửi thông báo thất bại");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      <Card style={{ borderRadius: 16 }}>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Space direction="vertical" size={2}>
            <Title level={4} style={{ margin: 0 }}>
              Gửi thông báo
            </Title>
            <Text type="secondary">
              Chọn kỳ, phạm vi gửi, nhập tiêu đề và nội dung, sau đó bấm{" "}
              <Text strong>Gửi ngay</Text>.
            </Text>
          </Space>

          <Divider style={{ margin: "8px 0" }} />

          <Row gutter={[12, 12]}>
            <Col xs={24} md={10}>
              <Text type="secondary">Kỳ gửi:</Text>
              <Select
                style={{ width: "100%", marginTop: 6 }}
                value={semesterId}
                onChange={(v) => setSemesterId(v)}
                options={semesters.map((s) => ({
                  value: s.id,
                  label: `${s.code}`,
                }))}
              />
            </Col>

            <Col xs={24} md={14}>
              <Text type="secondary">Phạm vi gửi:</Text>
              <div style={{ marginTop: 6 }}>
                <Radio.Group
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                >
                  <Radio value="ROOM">Theo phòng</Radio>
                  <Radio value="ALL">Toàn bộ phòng đang ở</Radio>
                </Radio.Group>
              </div>

              {scope === "ROOM" ? (
                <div style={{ marginTop: 10 }}>
                  <Text type="secondary">Chọn phòng:</Text>
                  <Select
                    style={{ width: 240, marginLeft: 8 }}
                    value={selectedRoom}
                    onChange={setSelectedRoom}
                    options={roomOptions}
                  />
                </div>
              ) : (
                <div style={{ marginTop: 10 }}>
                  <Tag color="blue">Đang gửi tới {roomCount} phòng</Tag>
                </div>
              )}
            </Col>
          </Row>

          <Divider style={{ margin: "8px 0" }} />

          {/* KPI mini */}
          <Row gutter={[12, 12]}>
            <Col xs={24} md={8}>
              <Card
                size="small"
                style={{ borderRadius: 14, background: token.colorFillAlter }}
              >
                <Space direction="vertical" size={4} style={{ width: "100%" }}>
                  <Text type="secondary">Kỳ gửi</Text>

                  <Tag
                    color="blue"
                    style={{
                      width: "fit-content",
                      fontSize: 18,
                      padding: "6px 12px",
                      borderRadius: 10,
                      margin: 0,
                    }}
                  >
                    {(selectedSemester?.code ?? "--").toString()}
                  </Tag>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card
                size="small"
                style={{ borderRadius: 14, background: token.colorFillAlter }}
              >
                <Statistic title="Số phòng nhận" value={roomCount} />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card
                size="small"
                style={{ borderRadius: 14, background: token.colorFillAlter }}
              >
                <Statistic
                  title="Số người nhận (ACTIVE)"
                  value={recipientsCount}
                />
              </Card>
            </Col>
          </Row>

          {recipientsCount <= 0 ? (
            <Alert
              type="warning"
              showIcon
              message="Không có người nhận hợp lệ"
              description="Vui lòng chọn phòng có người ở, hoặc chọn phạm vi 'Toàn bộ phòng đang ở'."
            />
          ) : null}

          {/* Form */}
          <div>
            <Text type="secondary">Tiêu đề (Subject):</Text>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="VD: Thông báo kiểm tra điện định kỳ"
              style={{ marginTop: 6 }}
            />
          </div>

          <div>
            <Text type="secondary">Nội dung (Content):</Text>
            <TextArea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung thông báo..."
              rows={7}
              style={{ marginTop: 6 }}
            />
            <Text type="secondary">
              Gợi ý: viết rõ thời gian, yêu cầu, người liên hệ (BQL tòa nhà).
            </Text>
          </div>

          <Divider style={{ margin: "8px 0" }} />

          <Space
            style={{ justifyContent: "space-between", width: "100%" }}
            wrap
          >
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={onSend}
              loading={sending}
              disabled={!canSend}
            >
              Gửi ngay
            </Button>
          </Space>
        </Space>
      </Card>
    </div>
  );
}
