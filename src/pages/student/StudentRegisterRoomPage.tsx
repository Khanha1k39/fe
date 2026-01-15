import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  Typography,
  Space,
  Input,
  Button,
  Table,
  Tag,
  Modal,
  Select,
  Divider,
  Spin,
  App,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ExclamationCircleOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

/** =======================
 * Types
 * ======================= */
type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode: string | null;
};

type SemesterDto = {
  id: number;
  code: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  regStartAt: string; // ISO
  current: boolean;
};

type RoomAvailableDto = {
  id: number;
  roomNumber: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  available: number;
  roomTypeId: number;
  roomTypeName: string;
  roomTypeCapacity: number;
  pricePerMonth: number;
  semesterId: number;
  createdAt: string;
  updatedAt: string;
};

type SemesterInfoDto = {
  code: string;
  name: string;
  regStartAt: string; // "2025-12-20" (theo sample)
  stayStartDate: string; // "YYYY-MM-DD"
  stayEndDate: string; // "YYYY-MM-DD"
};

type PageDto<T> = {
  totalPages: number;
  totalElements: number;
  first: boolean;
  last: boolean;
  size: number;
  content: T[];
  number: number; // page index
  numberOfElements: number;
  empty: boolean;
};

type AvailableRoomsResponseDto = {
  content: PageDto<RoomAvailableDto>;
  semesterInfo: SemesterInfoDto;
};

/** =======================
 * Helpers
 * ======================= */
function toDdMmYyyy(dateStr?: string) {
  if (!dateStr) return "--";
  const [y, m, d] = dateStr.split("-");
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

function formatVnd(n: number) {
  return n.toLocaleString("vi-VN") + " VND";
}

function genderTag(g: RoomAvailableDto["gender"]) {
  if (g === "MALE") return <Tag color="blue">Nam</Tag>;
  if (g === "FEMALE") return <Tag color="magenta">Nữ</Tag>;
  return <Tag>Khác</Tag>;
}

/** =======================
 * API calls
 * ======================= */
async function getActiveSemesters() {
  const res = await apiClient.get<ApiResponse<SemesterDto[]>>(
    "/semesters/active"
  );
  return res.data;
}

async function getAvailableRooms(params: {
  semesterId: number;
  page: number;
  size: number;
}) {
  const { semesterId, page, size } = params;
  const res = await apiClient.get<ApiResponse<AvailableRoomsResponseDto>>(
    `/rooms/student/semesters/${semesterId}/available-rooms`,
    { params: { page, size } }
  );
  return res.data;
}

/** =======================
 * Page
 * ======================= */
export default function StudentRoomRegisterPage() {
  const { message } = App.useApp();
  /** Semesters */
  const [semesters, setSemesters] = useState<SemesterDto[]>([]);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [semesterId, setSemesterId] = useState<number | undefined>(undefined);
  const navigate = useNavigate();
  const selectedSemester = useMemo(
    () => semesters.find((s) => s.id === semesterId),
    [semesters, semesterId]
  );

  /** Rooms paging */
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [rooms, setRooms] = useState<RoomAvailableDto[]>([]);
  const [semesterInfo, setSemesterInfo] = useState<SemesterInfoDto | null>(
    null
  );

  const [page, setPage] = useState(0); // 0-based
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);

  /** Search */
  const [roomKeyword, setRoomKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const debounceRef = useRef<number | null>(null);

  /** Modal hold */
  const [selectedRoom, setSelectedRoom] = useState<RoomAvailableDto | null>(
    null
  );
  const [openConfirm, setOpenConfirm] = useState(false);
  const [loadingHold, setLoadingHold] = useState(false);

  const semesterOptions = useMemo(
    () =>
      semesters.map((s) => ({
        value: s.id,
        label: `${s.code}${s.current ? " (hiện tại)" : ""}`,
      })),
    [semesters]
  );

  /** Load semesters on mount */
  useEffect(() => {
    (async () => {
      try {
        setLoadingSemesters(true);
        const res = await getActiveSemesters();
        if (!res.success) {
          message.error(res.message || "Không lấy được danh sách học kỳ");
          return;
        }
        const list = res.data || [];
        setSemesters(list);

        const current = list.find((x) => x.current) ?? list[0];
        setSemesterId(current?.id);
      } catch (err: any) {
        message.error(
          err?.response?.data?.message || err?.message || "Lỗi tải học kỳ"
        );
      } finally {
        setLoadingSemesters(false);
      }
    })();
  }, []);

  /** Debounce keyword */
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      setDebouncedKeyword(roomKeyword.trim());
    }, 300);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [roomKeyword]);

  /** Fetch rooms when semester/page/pageSize changes */
  const fetchRooms = async (opts?: { resetPage?: boolean }) => {
    if (!semesterId) return;
    try {
      setLoadingRooms(true);

      const nextPage = opts?.resetPage ? 0 : page;
      const res = await getAvailableRooms({
        semesterId,
        page: nextPage,
        size: pageSize,
      });

      if (!res.success) {
        message.error(res.message || "Tải danh sách phòng thất bại");
        return;
      }

      const pageDto = res.data?.content;
      const list = pageDto?.content ?? [];

      setRooms(list);
      setSemesterInfo(res.data?.semesterInfo ?? null);
      setTotal(pageDto?.totalElements ?? 0);

      if (opts?.resetPage) setPage(0);
    } catch (err: any) {
      message.error(
        err?.response?.data?.message ||
          err?.message ||
          "Lỗi tải danh sách phòng"
      );
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    if (!semesterId) return;
    // đổi kỳ thì reset page về 0
    fetchRooms({ resetPage: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semesterId, pageSize]);

  useEffect(() => {
    if (!semesterId) return;
    fetchRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  /** Client-side filter theo keyword (vì API chưa thấy param search) */
  const filtered = useMemo(() => {
    if (!debouncedKeyword) return rooms;
    return rooms.filter((r) => r.roomNumber.includes(debouncedKeyword));
  }, [rooms, debouncedKeyword]);

  /** Rent range (ưu tiên semesterInfo từ API rooms) */
  const rentRange = useMemo(() => {
    if (semesterInfo?.stayStartDate && semesterInfo?.stayEndDate) {
      return `${toDdMmYyyy(semesterInfo.stayStartDate)} - ${toDdMmYyyy(
        semesterInfo.stayEndDate
      )}`;
    }
    // fallback nếu chưa load rooms
    if (!selectedSemester) return "--";
    return `${toDdMmYyyy(selectedSemester.startDate)} - ${toDdMmYyyy(
      selectedSemester.endDate
    )}`;
  }, [semesterInfo, selectedSemester]);

  const columns: ColumnsType<RoomAvailableDto> = [
    {
      title: "STT",
      key: "stt",
      width: 70,
      align: "center",
      render: (_, __, idx) => idx + 1 + page * pageSize,
    },
    { title: "Số phòng", dataIndex: "roomNumber", align: "center", width: 120 },
    {
      title: "Loại phòng",
      dataIndex: "roomTypeName",
      align: "center",
      width: 160,
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      align: "center",
      width: 120,
      render: (g) => genderTag(g),
    },
    {
      title: "Sức chứa",
      dataIndex: "roomTypeCapacity",
      align: "center",
      width: 120,
      render: (v: number) => <Tag>{v} chỗ</Tag>,
    },
    {
      title: "Còn trống",
      dataIndex: "available",
      align: "center",
      width: 140,
      render: (v: number) => (
        <Tag style={{ padding: "6px 10px", borderRadius: 8 }}>
          {String(v).padStart(2, "0")} chỗ
        </Tag>
      ),
    },
    {
      title: "Giá / tháng",
      dataIndex: "pricePerMonth",
      align: "center",
      width: 160,
      render: (v: number) => <Tag color="green">{formatVnd(v)}</Tag>,
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center",
      width: 140,
      render: (_, row) => (
        <Button
          type="primary"
          disabled={!semesterId || row.available <= 0}
          onClick={() => {
            setSelectedRoom(row);
            setOpenConfirm(true);
          }}
        >
          Chọn phòng
        </Button>
      ),
    },
  ];

  const onReset = () => {
    setRoomKeyword("");
    // reload lại page hiện tại
    fetchRooms();
  };

  const onConfirmHold = async () => {
    if (!selectedRoom || !semesterId) return;

    try {
      setLoadingHold(true);

      const res = await apiClient.post<{
        success: boolean;
        message: string;
        data: any;
        errorCode: string | null;
      }>("/student/register", {
        semesterId,
        roomId: selectedRoom.id,
      });

      if (!res.data?.success) {
        message.error(res.data?.message || "Đăng ký phòng thất bại");
        return;
      }

      message.success(
        res.data?.message ||
          `Đăng ký phòng ${selectedRoom.roomNumber} thành công.`
      );
      setOpenConfirm(false);
      navigate("/student/room-fee");

      // Nếu backend trả về holdId / paymentUrl / invoiceId thì bạn navigate ở đây
      // navigate(`/student/register-room/pay?holdId=${res.data.data.holdId}`)
    } catch (err: any) {
      // bắt message error trả về từ backend
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Đăng ký phòng thất bại";

      message.error(backendMsg);
    } finally {
      setLoadingHold(false);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <Card style={{ borderRadius: 16 }}>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Title level={4} style={{ margin: 0, color: "#b10000" }}>
            Đăng ký phòng
          </Title>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <Text style={{ fontSize: 16 }}>
              <Text strong style={{ color: "#b10000" }}>
                Kỳ hạn thuê phòng:
              </Text>{" "}
              {loadingRooms && !semesterInfo ? (
                <Spin size="small" />
              ) : (
                rentRange
              )}
            </Text>
          </div>

          <Divider style={{ margin: "8px 0" }} />

          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "end",
            }}
          >
            <div style={{ minWidth: 260 }}>
              <Text type="secondary">Kỳ đăng ký (đang hoạt động):</Text>
              <Select
                value={semesterId}
                onChange={(v) => setSemesterId(v)}
                style={{ width: "100%", marginTop: 6 }}
                loading={loadingSemesters}
                placeholder="Chọn học kỳ"
                options={semesterOptions}
                allowClear
              />
            </div>

            <div style={{ minWidth: 220 }}>
              <Text type="secondary">Nhập số phòng:</Text>
              <Input
                placeholder="VD: 101"
                value={roomKeyword}
                onChange={(e) => setRoomKeyword(e.target.value)}
                style={{ marginTop: 6 }}
              />
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={() => fetchRooms()}
              >
                Tải lại
              </Button>
              <Button icon={<ReloadOutlined />} onClick={onReset}>
                Làm mới
              </Button>
            </div>
          </div>

          <Table<RoomAvailableDto>
            rowKey="id"
            loading={loadingRooms}
            columns={columns}
            dataSource={filtered}
            pagination={{
              current: page + 1, // AntD 1-based
              pageSize,
              total,
              showSizeChanger: true,
              onChange: (nextPage, nextSize) => {
                // AntD page là 1-based
                setPage(nextPage - 1);
                if (nextSize && nextSize !== pageSize) {
                  setPageSize(nextSize);
                }
              },
            }}
          />

          <Text type="secondary">
            Tổng số bản ghi (server): {total} • Đang hiển thị (sau filter):{" "}
            {filtered.length}
          </Text>

          {semesterInfo ? (
            <Text type="secondary">
              {semesterInfo.name ? (
                <>
                  Kỳ: <Text strong>{semesterInfo.name}</Text> •{" "}
                </>
              ) : null}
              Mã: <Text strong>{semesterInfo.code}</Text> • RegStartAt:{" "}
              <Text strong>{semesterInfo.regStartAt}</Text>
            </Text>
          ) : null}
        </Space>
      </Card>

      <Modal
        open={openConfirm}
        onCancel={() => setOpenConfirm(false)}
        footer={[
          <Button key="cancel" onClick={() => setOpenConfirm(false)}>
            Hủy
          </Button>,
          <Button
            key="ok"
            type="primary"
            loading={loadingHold}
            onClick={onConfirmHold}
            disabled={!semesterId}
          >
            Xác nhận
          </Button>,
        ]}
        title={
          <Space>
            <ExclamationCircleOutlined style={{ color: "#faad14" }} />
            <span>Xác nhận chọn phòng</span>
          </Space>
        }
      >
        <div style={{ lineHeight: 1.7 }}>
          <Text>
            Sau khi xác nhận, phòng sẽ được <Text strong>giữ chỗ</Text> trong
            vòng{" "}
            <Text strong style={{ color: "#b10000" }}>
              15 phút
            </Text>
            .
          </Text>
          <br />
          <Text type="secondary">
            <Text strong style={{ color: "#b10000" }}>
              Lưu ý:
            </Text>{" "}
            Bạn cần thực hiện thanh toán trong thời gian giữ phòng để hoàn tất
            đặt phòng.
          </Text>

          <div style={{ marginTop: 12 }}>
            <Text type="secondary">Kỳ:</Text>{" "}
            <Text strong>
              {semesterInfo?.name || selectedSemester?.code || "--"}
            </Text>
            <br />
            <Text type="secondary">Phòng:</Text>{" "}
            <Text strong>{selectedRoom?.roomNumber ?? "--"}</Text>
            <br />
            <Text type="secondary">Giá / tháng:</Text>{" "}
            <Text strong>
              {selectedRoom ? formatVnd(selectedRoom.pricePerMonth) : "--"}
            </Text>
          </div>
        </div>
      </Modal>
    </div>
  );
}
