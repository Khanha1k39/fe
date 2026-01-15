import { useEffect, useMemo, useState } from "react";
import { App, Button, Card, Modal, Space, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import apiClient from "@/services/api/axiosService";

const { Title, Text } = Typography;

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode: string | null;
};

type StudentRegistrationDto = {
  semesterId: number;
  semesterCode: string; // "HK1-2025"
  roomNumber: string; // "101"
  semesterStartDate: string; // "YYYY-MM-DD"
  semesterEndDate: string; // "YYYY-MM-DD"
};

type RoommateDto = {
  studentId: number;
  studentCode: string;
  fullName: string;
  // tạm thời chưa dùng các field khác
  // email?: string;
  // phone?: string;
  // className?: string;
  // faculty?: string;
  gender: "MALE" | "FEMALE";
};

function getBackendErrorMessage(err: any) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Có lỗi xảy ra"
  );
}

export default function StudentMyRoomPage() {
  const { message } = App.useApp();

  // main table
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<StudentRegistrationDto[]>([]);

  // modal detail
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<StudentRegistrationDto | null>(
    null
  );

  const [detailLoading, setDetailLoading] = useState(false);
  const [roommates, setRoommates] = useState<RoommateDto[]>([]);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);

      const res = await apiClient.get<ApiResponse<StudentRegistrationDto[]>>(
        "/student/registrations"
      );

      if (!res.data?.success) {
        message.error(res.data?.message || "Không tải được danh sách đăng ký");
        setRows([]);
        return;
      }

      const list = res.data.data ?? [];
      // sort theo semesterStartDate mới nhất trước
      list.sort(
        (a, b) =>
          new Date(b.semesterStartDate).getTime() -
          new Date(a.semesterStartDate).getTime()
      );

      setRows(list);
    } catch (err: any) {
      message.error(getBackendErrorMessage(err));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoommates = async (semesterId: number) => {
    try {
      setDetailLoading(true);

      const res = await apiClient.get<ApiResponse<RoommateDto[]>>(
        "/student/roommates",
        {
          params: { semesterId },
        }
      );

      if (!res.data?.success) {
        message.error(
          res.data?.message || "Không tải được danh sách bạn cùng phòng"
        );
        setRoommates([]);
        return;
      }

      setRoommates(res.data.data ?? []);
    } catch (err: any) {
      message.error(getBackendErrorMessage(err));
      setRoommates([]);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  // khi mở modal (selectedRow đổi) thì gọi api roommates
  useEffect(() => {
    if (!detailOpen) return;
    if (!selectedRow?.semesterId) return;
    fetchRoommates(selectedRow.semesterId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailOpen, selectedRow?.semesterId]);

  const roommateColumns: ColumnsType<RoommateDto> = useMemo(
    () => [
      {
        title: "MSSV",
        dataIndex: "studentCode",
        key: "studentCode",
        width: 140,
      },
      {
        title: "Họ tên",
        dataIndex: "fullName",
        key: "fullName",
      },
      {
        title: "Giới tính",
        dataIndex: "gender",
        key: "gender",
        width: 120,
        render: (v: RoommateDto["gender"]) => (
          <Tag color={v === "MALE" ? "blue" : "pink"}>
            {v === "MALE" ? "Nam" : "Nữ"}
          </Tag>
        ),
      },
    ],
    []
  );

  const columns: ColumnsType<StudentRegistrationDto> = useMemo(
    () => [
      {
        title: "Kỳ",
        dataIndex: "semesterCode",
        key: "semesterCode",
        width: 160,
        render: (v: string) => (
          <Tag
            color="blue"
            style={{ fontSize: 14, padding: "4px 10px", borderRadius: 10 }}
          >
            {String(v)}
          </Tag>
        ),
      },
      {
        title: "Phòng ở",
        dataIndex: "roomNumber",
        key: "roomNumber",
        width: 140,
        render: (v: string) => <Text strong>{v}</Text>,
      },
      {
        title: "Loại phòng",
        dataIndex: "roomTypeName",
        key: "roomTypeName",
        width: 140,
        render: (v: string) => <Text strong>{v}</Text>,
      },
      {
        title: "Ngày bắt đầu",
        dataIndex: "semesterStartDate",
        key: "semesterStartDate",
        width: 160,
        render: (v: string) => <Tag>{v}</Tag>,
      },
      {
        title: "Ngày kết thúc",
        dataIndex: "semesterEndDate",
        key: "semesterEndDate",
        width: 160,
        render: (v: string) => <Tag>{v}</Tag>,
      },
      {
        title: "Hành động",
        key: "action",
        width: 140,
        render: (_: any, record) => (
          <Button
            type="link"
            onClick={() => {
              setSelectedRow(record);
              setDetailOpen(true);
            }}
          >
            Xem chi tiết
          </Button>
        ),
      },
    ],
    []
  );

  const closeDetail = () => {
    setDetailOpen(false);
    setSelectedRow(null);
    setRoommates([]);
  };

  return (
    <div style={{ padding: 16 }}>
      <Card style={{ borderRadius: 16 }}>
        <Space style={{ justifyContent: "space-between", width: "100%" }} wrap>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Phòng của tôi
            </Title>
            <Text type="secondary">Danh sách các phòng bạn đã đăng ký</Text>
          </div>

          <Button onClick={fetchRegistrations} loading={loading}>
            Tải lại
          </Button>
        </Space>

        <div style={{ marginTop: 12 }}>
          <Table<StudentRegistrationDto>
            rowKey={(r) => `${r.semesterId}-${r.roomNumber}`}
            columns={columns}
            dataSource={rows}
            loading={loading}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: loading
                ? "Đang tải..."
                : "Bạn chưa có đăng ký phòng nào.",
            }}
          />
        </div>
      </Card>

      <Modal
        open={detailOpen}
        title={
          selectedRow
            ? `Danh sách sinh viên - Phòng ${selectedRow.roomNumber} (${selectedRow.semesterCode})`
            : "Danh sách sinh viên"
        }
        onCancel={closeDetail}
        footer={[
          <Button key="close" onClick={closeDetail}>
            Đóng
          </Button>,
        ]}
        width={760}
      >
        <Table<RoommateDto>
          rowKey="studentId"
          columns={roommateColumns}
          dataSource={roommates}
          loading={detailLoading}
          pagination={false}
          locale={{
            emptyText: detailLoading ? "Đang tải..." : "Không có dữ liệu.",
          }}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell colSpan={3}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 12,
                    }}
                  >
                    <Text type="secondary">
                      Tổng số học sinh trong phòng này
                    </Text>
                    <Text strong>{roommates.length}</Text>
                  </div>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      </Modal>
    </div>
  );
}
