import React, { useMemo, useState } from "react";
import { Card, Input, List, Space, Tag, Typography, Empty, Button } from "antd";
import { NotificationOutlined, SearchOutlined } from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;

type Announcement = {
  id: number;
  subject: string;
  content: string;
  sentAt: string; // ISO
  sentBy: string;
  scope: "ROOM" | "BUILDING";
  roomNumber?: string;
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const pad = (x: number) => String(x).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function scopeTag(a: Announcement) {
  if (a.scope === "ROOM") {
    return (
      <Tag style={{ borderRadius: 999 }}>Theo phòng {a.roomNumber ?? "--"}</Tag>
    );
  }
  return <Tag style={{ borderRadius: 999 }}>Toàn tòa</Tag>;
}

export default function StudentAnnouncementsPage() {
  // Hard data
  const [items] = useState<Announcement[]>(() => {
    const base = Date.now();
    return [
      {
        id: 7001,
        subject: "Thông báo kiểm tra điện tháng 11",
        content:
          "BQL sẽ kiểm tra đồng hồ điện các phòng vào 19:30 hôm nay. Vui lòng có mặt hoặc phối hợp mở cửa phòng.",
        sentAt: new Date(base - 2 * 60 * 60 * 1000).toISOString(),
        sentBy: "Staff KTX (BQL Tòa A)",
        scope: "BUILDING",
      },
      {
        id: 7002,
        subject: "Nhắc nhở thanh toán hóa đơn điện",
        content:
          "Phòng 105 còn hóa đơn điện chưa thanh toán. Bạn có thể thanh toán qua VNPAY trên hệ thống. Nếu muốn thanh toán tiền mặt, vui lòng xuống gặp BQL tòa nhà.",
        sentAt: new Date(base - 20 * 60 * 60 * 1000).toISOString(),
        sentBy: "Staff KTX (BQL Tòa A)",
        scope: "ROOM",
        roomNumber: "105",
      },
      {
        id: 7003,
        subject: "Thông báo bảo trì nước nóng",
        content:
          "Khu vực tầng 1 sẽ tạm dừng nước nóng từ 08:00 - 11:00 ngày mai để bảo trì. Mong các bạn thông cảm.",
        sentAt: new Date(base - 3 * 24 * 60 * 60 * 1000).toISOString(),
        sentBy: "Staff KTX (BQL Tòa A)",
        scope: "BUILDING",
      },
    ];
  });

  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const arr = items
      .slice()
      .sort((a, b) => +new Date(b.sentAt) - +new Date(a.sentAt));
    if (!kw) return arr;
    return arr.filter((x) =>
      `${x.subject}\n${x.content}`.toLowerCase().includes(kw)
    );
  }, [items, q]);

  const [selectedId, setSelectedId] = useState<number>(
    () => filtered[0]?.id ?? 0
  );

  const selected = useMemo(
    () => filtered.find((x) => x.id === selectedId) ?? null,
    [filtered, selectedId]
  );

  // Nếu filter làm mất selected thì auto chọn cái đầu
  React.useEffect(() => {
    if (!filtered.length) return;
    if (!selectedId || !filtered.some((x) => x.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  return (
    <div style={{ padding: 16 }}>
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        <Space align="baseline" wrap>
          <NotificationOutlined />
          <Title level={4} style={{ margin: 0 }}>
            Thông báo
          </Title>
        </Space>

        <div
          style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 12 }}
        >
          {/* LEFT: List */}
          <Card
            style={{
              borderRadius: 16,
              height: "calc(100vh - 160px)",
              overflow: "hidden",
            }}
          >
            <Space direction="vertical" size={10} style={{ width: "100%" }}>
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm theo tiêu đề / nội dung..."
                prefix={<SearchOutlined />}
                allowClear
              />

              <div style={{ height: "calc(100vh - 240px)", overflow: "auto" }}>
                <List
                  dataSource={filtered}
                  locale={{ emptyText: "Chưa có thông báo nào." }}
                  renderItem={(a) => {
                    const active = a.id === selectedId;
                    return (
                      <List.Item
                        onClick={() => setSelectedId(a.id)}
                        style={{
                          cursor: "pointer",
                          borderRadius: 12,
                          padding: 12,
                          marginBottom: 8,
                          background: active
                            ? "rgba(22,119,255,0.10)"
                            : "transparent",
                          border: active
                            ? "1px solid rgba(22,119,255,0.25)"
                            : "1px solid transparent",
                        }}
                      >
                        <Space
                          direction="vertical"
                          size={4}
                          style={{ width: "100%" }}
                        >
                          <Space
                            wrap
                            style={{
                              justifyContent: "space-between",
                              width: "100%",
                            }}
                          >
                            <Text strong ellipsis style={{ maxWidth: 260 }}>
                              {a.subject}
                            </Text>
                            <Text type="secondary">
                              {formatDateTime(a.sentAt)}
                            </Text>
                          </Space>

                          <Space wrap>
                            {scopeTag(a)}
                            <Text
                              type="secondary"
                              ellipsis
                              style={{ maxWidth: 330 }}
                            >
                              {a.sentBy}
                            </Text>
                          </Space>

                          <Text
                            type="secondary"
                            ellipsis={{ tooltip: a.content }}
                          >
                            {a.content}
                          </Text>
                        </Space>
                      </List.Item>
                    );
                  }}
                />
              </div>
            </Space>
          </Card>

          {/* RIGHT: Detail */}
          <Card style={{ borderRadius: 16, minHeight: "calc(100vh - 160px)" }}>
            {!selected ? (
              <Empty description="Chọn một thông báo để xem chi tiết" />
            ) : (
              <Space direction="vertical" size={10} style={{ width: "100%" }}>
                <Space direction="vertical" size={2} style={{ width: "100%" }}>
                  <Title level={5} style={{ margin: 0 }}>
                    {selected.subject}
                  </Title>
                  <Space wrap>
                    {scopeTag(selected)}
                    <Text type="secondary">
                      Gửi lúc: {formatDateTime(selected.sentAt)} •{" "}
                      {selected.sentBy}
                    </Text>
                  </Space>
                </Space>

                <Card style={{ borderRadius: 12 }}>
                  <Paragraph
                    style={{ whiteSpace: "pre-wrap", marginBottom: 0 }}
                  >
                    {selected.content}
                  </Paragraph>
                </Card>
              </Space>
            )}
          </Card>
        </div>
      </Space>
    </div>
  );
}
