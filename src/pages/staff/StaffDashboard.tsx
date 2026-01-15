// import React, { useMemo, useState } from "react";
// import {
//   Card,
//   Col,
//   Divider,
//   Progress,
//   Row,
//   Select,
//   Space,
//   Statistic,
//   Table,
//   Tag,
//   Typography,
//   Button,
//   Input,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import {
//   ReloadOutlined,
//   SearchOutlined,
//   HomeOutlined,
//   TeamOutlined,
//   DollarOutlined,
// } from "@ant-design/icons";

// const { Title, Text } = Typography;

// type Semester = {
//   id: number;
//   code: string; // "20261"
//   name: string; // "HK1 2025-2026"
//   stayStartDate: string; // YYYY-MM-DD
//   stayEndDate: string; // YYYY-MM-DD
//   current: boolean;
// };

// type DashboardStats = {
//   totalRooms: number;
//   totalBeds: number;

//   occupiedBeds: number; // số người đang ở
//   availableBeds: number; // trống

//   maleOccupied: number;
//   femaleOccupied: number;

//   // Tiền phòng
//   roomFeePaid: number; // ✅ chỉ cần cái này
// };

// type RoomAttentionRow = {
//   key: string;
//   roomId: number;
//   roomNumber: string;
//   gender: "MALE" | "FEMALE";
//   capacity: number;
//   occupied: number;
//   available: number;
//   note: "Trống nhiều" | "Sắp đầy";
// };

// function formatVnd(n: number) {
//   return Number(n || 0).toLocaleString("vi-VN") + " đ";
// }

// function genderTag(g: "MALE" | "FEMALE") {
//   return g === "MALE" ? (
//     <Tag color="blue">Nam</Tag>
//   ) : (
//     <Tag color="magenta">Nữ</Tag>
//   );
// }

// export default function StaffSemesterDashboardMockPage() {
//   const semesters: Semester[] = [
//     {
//       id: 1,
//       code: "20261",
//       name: "HK1 2025-2026",
//       stayStartDate: "2026-01-01",
//       stayEndDate: "2026-06-30",
//       current: true,
//     },
//     {
//       id: 2,
//       code: "20252",
//       name: "HK2 2024-2025",
//       stayStartDate: "2025-07-01",
//       stayEndDate: "2025-12-31",
//       current: false,
//     },
//   ];

//   const [semesterId, setSemesterId] = useState<number>(
//     semesters.find((s) => s.current)?.id ?? semesters[0].id
//   );
//   const selectedSemester = useMemo(
//     () => semesters.find((s) => s.id === semesterId) ?? semesters[0],
//     [semesterId]
//   );

//   // ===== MOCK data theo kỳ (1 building) =====
//   const statsBySemester: Record<number, DashboardStats> = {
//     1: {
//       totalRooms: 120,
//       totalBeds: 840,
//       occupiedBeds: 712,
//       availableBeds: 128,
//       maleOccupied: 380,
//       femaleOccupied: 332,
//       roomFeePaid: 420_000_000,
//     },
//     2: {
//       totalRooms: 120,
//       totalBeds: 840,
//       occupiedBeds: 790,
//       availableBeds: 50,
//       maleOccupied: 420,
//       femaleOccupied: 370,
//       roomFeePaid: 545_000_000,
//     },
//   };

//   const attentionRoomsBySemester: Record<number, RoomAttentionRow[]> = {
//     1: [
//       {
//         key: "101",
//         roomId: 1,
//         roomNumber: "101",
//         gender: "MALE",
//         capacity: 8,
//         occupied: 2,
//         available: 6,
//         note: "Trống nhiều",
//       },
//       {
//         key: "102",
//         roomId: 2,
//         roomNumber: "102",
//         gender: "FEMALE",
//         capacity: 6,
//         occupied: 5,
//         available: 1,
//         note: "Sắp đầy",
//       },
//       {
//         key: "203",
//         roomId: 3,
//         roomNumber: "203",
//         gender: "MALE",
//         capacity: 6,
//         occupied: 6,
//         available: 0,
//         note: "Sắp đầy",
//       },
//       {
//         key: "305",
//         roomId: 4,
//         roomNumber: "305",
//         gender: "FEMALE",
//         capacity: 8,
//         occupied: 3,
//         available: 5,
//         note: "Trống nhiều",
//       },
//     ],
//     2: [
//       {
//         key: "101",
//         roomId: 1,
//         roomNumber: "101",
//         gender: "MALE",
//         capacity: 8,
//         occupied: 7,
//         available: 1,
//         note: "Sắp đầy",
//       },
//       {
//         key: "118",
//         roomId: 8,
//         roomNumber: "118",
//         gender: "FEMALE",
//         capacity: 8,
//         occupied: 8,
//         available: 0,
//         note: "Sắp đầy",
//       },
//       {
//         key: "214",
//         roomId: 9,
//         roomNumber: "214",
//         gender: "FEMALE",
//         capacity: 6,
//         occupied: 4,
//         available: 2,
//         note: "Trống nhiều",
//       },
//     ],
//   };

//   const stats = statsBySemester[semesterId];
//   const roomsAttention = attentionRoomsBySemester[semesterId] ?? [];

//   const [keyword, setKeyword] = useState("");
//   const filteredRoomsAttention = useMemo(() => {
//     const k = keyword.trim();
//     if (!k) return roomsAttention;
//     return roomsAttention.filter((r) => r.roomNumber.includes(k));
//   }, [roomsAttention, keyword]);

//   const occupancyRate = useMemo(() => {
//     if (!stats || stats.totalBeds <= 0) return 0;
//     return Math.round((stats.occupiedBeds / stats.totalBeds) * 100);
//   }, [stats]);

//   const roomAttentionColumns: ColumnsType<RoomAttentionRow> = [
//     { title: "Phòng", dataIndex: "roomNumber", key: "roomNumber", width: 100 },
//     {
//       title: "Giới tính",
//       dataIndex: "gender",
//       key: "gender",
//       width: 120,
//       render: (g) => genderTag(g),
//     },
//     {
//       title: "Sức chứa",
//       dataIndex: "capacity",
//       key: "capacity",
//       align: "right",
//       width: 110,
//       render: (v) => <Tag>{v}</Tag>,
//     },
//     {
//       title: "Đang ở",
//       dataIndex: "occupied",
//       key: "occupied",
//       align: "right",
//       width: 110,
//       render: (v) => <Tag color="blue">{v}</Tag>,
//     },
//     {
//       title: "Còn trống",
//       dataIndex: "available",
//       key: "available",
//       align: "right",
//       width: 110,
//       render: (v) => <Tag color="green">{v}</Tag>,
//     },
//     {
//       title: "Gợi ý",
//       dataIndex: "note",
//       key: "note",
//       width: 140,
//       render: (v) =>
//         v === "Trống nhiều" ? (
//           <Tag color="orange">{v}</Tag>
//         ) : (
//           <Tag color="red">{v}</Tag>
//         ),
//     },
//   ];

//   const onReloadMock = async () => {
//     // mock reload feel
//     await new Promise((r) => setTimeout(r, 250));
//   };

//   return (
//     <div style={{ padding: 16 }}>
//       <Space direction="vertical" size={16} style={{ width: "100%" }}>
//         {/* Header */}
//         <Card style={{ borderRadius: 16 }}>
//           <Space
//             style={{ justifyContent: "space-between", width: "100%" }}
//             wrap
//           >
//             <Space direction="vertical" size={2}>
//               <Title level={4} style={{ margin: 0 }}>
//                 Dashboard KTX (STAFF) — Thống kê theo kỳ
//               </Title>
//               <Text type="secondary">
//                 Thời gian ở:{" "}
//                 <Text strong>{selectedSemester.stayStartDate}</Text> →{" "}
//                 <Text strong>{selectedSemester.stayEndDate}</Text>
//               </Text>
//             </Space>

//             <Space wrap>
//               <Text type="secondary">Học kỳ:</Text>
//               <Select
//                 style={{ width: 280 }}
//                 value={semesterId}
//                 onChange={setSemesterId}
//                 options={semesters.map((s) => ({
//                   value: s.id,
//                   label: `${s.name} (${s.code})${
//                     s.current ? " • hiện tại" : ""
//                   }`,
//                 }))}
//               />
//               <Button icon={<ReloadOutlined />} onClick={onReloadMock}>
//                 Tải lại
//               </Button>
//             </Space>
//           </Space>

//           <Divider style={{ margin: "12px 0" }} />

//           {/* KPI cards: occupancy */}
//           <Row gutter={[12, 12]}>
//             <Col xs={24} md={8}>
//               <Card size="small" style={{ borderRadius: 14 }}>
//                 <Space align="start">
//                   <HomeOutlined style={{ fontSize: 20 }} />
//                   <div style={{ width: "100%" }}>
//                     <Statistic title="Phòng (tổng)" value={stats.totalRooms} />
//                     <Text type="secondary">Tổng chỗ: {stats.totalBeds}</Text>
//                   </div>
//                 </Space>
//               </Card>
//             </Col>

//             <Col xs={24} md={8}>
//               <Card size="small" style={{ borderRadius: 14 }}>
//                 <Space align="start">
//                   <TeamOutlined style={{ fontSize: 20 }} />
//                   <div style={{ width: "100%" }}>
//                     <Statistic
//                       title="Số người đang ở"
//                       value={stats.occupiedBeds}
//                     />
//                     <Text type="secondary">
//                       Nam: {stats.maleOccupied} • Nữ: {stats.femaleOccupied}
//                     </Text>
//                     <Progress
//                       percent={occupancyRate}
//                       style={{ marginTop: 8 }}
//                     />
//                     <Text type="secondary">
//                       Tỷ lệ lấp đầy: {occupancyRate}%
//                     </Text>
//                   </div>
//                 </Space>
//               </Card>
//             </Col>

//             <Col xs={24} md={8}>
//               <Card size="small" style={{ borderRadius: 14 }}>
//                 <Space align="start">
//                   <HomeOutlined style={{ fontSize: 20 }} />
//                   <div style={{ width: "100%" }}>
//                     <Statistic
//                       title="Chỗ còn trống"
//                       value={stats.availableBeds}
//                     />
//                     <Text type="secondary">Tổng chỗ: {stats.totalBeds}</Text>
//                     <Progress
//                       percent={Math.max(0, 100 - occupancyRate)}
//                       style={{ marginTop: 8 }}
//                     />
//                     <Text type="secondary">
//                       Tỷ lệ trống: {Math.max(0, 100 - occupancyRate)}%
//                     </Text>
//                   </div>
//                 </Space>
//               </Card>
//             </Col>
//           </Row>

//           {/* ✅ ONLY ONE CARD FOR ROOM FEE PAID */}
//           <Row gutter={[12, 12]} style={{ marginTop: 12 }}>
//             <Col xs={24} md={24}>
//               <Card size="small" style={{ borderRadius: 14 }}>
//                 <Space align="start">
//                   <DollarOutlined style={{ fontSize: 20 }} />
//                   <div style={{ width: "100%" }}>
//                     <Statistic
//                       title="Tổng tiền phòng đã thu"
//                       value={formatVnd(stats.roomFeePaid)}
//                     />
//                     <Text type="secondary">
//                       (Mock) Doanh thu theo kỳ {selectedSemester.code}
//                     </Text>
//                   </div>
//                 </Space>
//               </Card>
//             </Col>
//           </Row>
//         </Card>

//         {/* Rooms attention */}
//         <Card style={{ borderRadius: 16 }} title="Phòng cần chú ý">
//           <Space
//             wrap
//             style={{ justifyContent: "space-between", width: "100%" }}
//           >
//             <Space wrap>
//               <Input
//                 style={{ width: 260 }}
//                 prefix={<SearchOutlined />}
//                 placeholder="Tìm theo số phòng (VD: 101)"
//                 value={keyword}
//                 onChange={(e) => setKeyword(e.target.value)}
//                 allowClear
//               />
//               <Text type="secondary">
//                 Tổng: <Text strong>{roomsAttention.length}</Text> • Hiển thị:{" "}
//                 <Text strong>{filteredRoomsAttention.length}</Text>
//               </Text>
//             </Space>
//             <Tag color="orange">Trống nhiều</Tag>
//             <Tag color="red">Sắp đầy</Tag>
//           </Space>

//           <Divider style={{ margin: "12px 0" }} />

//           <Table
//             rowKey="key"
//             columns={roomAttentionColumns}
//             dataSource={filteredRoomsAttention}
//             pagination={{ pageSize: 8 }}
//           />
//         </Card>
//       </Space>
//     </div>
//   );
// }

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Button,
  Card,
  Col,
  Divider,
  Input,
  Progress,
  Row,
  Select,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ReloadOutlined,
  SearchOutlined,
  HomeOutlined,
  TeamOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";

const { Title, Text } = Typography;

/** ================== Types (match backend response) ================== */
type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode: string | null;
};

type Semester = {
  id: number;
  code: string; // "HK1-2025" / "20261"
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  regStartAt: string; // ISO datetime
  current: boolean;
  createdAt?: string;
  updatedAt?: string;
  isDeleted?: boolean;
};

type DashboardStats = {
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  maleOccupied: number;
  femaleOccupied: number;
  roomFeePaid: number; // backend trả 0.00 -> number
};

type RoomSemesterStat = {
  id: number;
  semesterId: number;
  semesterCode: string;
  roomId: number;
  roomNumber: string;
  roomTypeId: number;
  roomTypeName: string;
  roomTypeCapacity: number;
  available: number;
  gender: "MALE" | "FEMALE";
  createdAt?: string;
  updatedAt?: string;
};

type RoomAttentionRow = {
  key: string;
  roomId: number;
  roomNumber: string;
  gender: "MALE" | "FEMALE";
  capacity: number;
  occupied: number;
  available: number;
  note: "Trống nhiều" | "Sắp đầy";
};

/** ================== Helpers ================== */
function formatVnd(n: number) {
  return Number(n || 0).toLocaleString("vi-VN") + " đ";
}

function genderTag(g: "MALE" | "FEMALE") {
  return g === "MALE" ? (
    <Tag color="blue">Nam</Tag>
  ) : (
    <Tag color="magenta">Nữ</Tag>
  );
}

// rule đơn giản để gợi ý (2 trạng thái đúng như UI cũ):
// - "Trống nhiều" nếu tỷ lệ lấp đầy < 50%
// - "Sắp đầy" nếu tỷ lệ lấp đầy >= 80% hoặc available <= 1
function calcNote(
  capacity: number,
  available: number
): "Trống nhiều" | "Sắp đầy" {
  const occupied = Math.max(0, capacity - available);
  const rate = capacity > 0 ? occupied / capacity : 0;

  if (available <= 1 || rate >= 0.8) return "Sắp đầy";
  if (rate < 0.5) return "Trống nhiều";
  // vùng giữa 50% - 80%: bạn muốn hiển thị 2 trạng thái thôi, nên mình cho về "Trống nhiều"
  return "Trống nhiều";
}

export default function StaffSemesterDashboardPage() {
  const [msgApi, contextHolder] = message.useMessage();

  /** =============== State =============== */
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | null>(null);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [roomsRaw, setRoomsRaw] = useState<RoomSemesterStat[]>([]);

  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [keyword, setKeyword] = useState("");

  const selectedSemester = useMemo(() => {
    if (!semesterId) return null;
    return semesters.find((s) => s.id === semesterId) ?? null;
  }, [semesterId, semesters]);

  /** =============== API calls =============== */
  const fetchSemesters = async () => {
    setLoadingSemesters(true);
    try {
      const res = await apiClient.get<ApiResponse<Semester[]>>("/semesters");
      if (!res.data.success)
        throw new Error(res.data.message || "Fetch semesters failed");

      const list = (res.data.data || []).filter((s) => !s.isDeleted);
      setSemesters(list);

      // set default semester: current=true -> fallback first
      setSemesterId((prev) => {
        if (prev) return prev;
        const cur = list.find((x) => x.current);
        return cur?.id ?? list[0]?.id ?? null;
      });
    } catch (e: any) {
      msgApi.error(e?.message || "Không tải được danh sách học kỳ");
    } finally {
      setLoadingSemesters(false);
    }
  };

  const fetchStats = async (sid: number) => {
    setLoadingStats(true);
    try {
      const res = await apiClient.get<ApiResponse<DashboardStats>>(
        `/staff/statistics/semester/${sid}`
      );
      if (!res.data.success)
        throw new Error(res.data.message || "Fetch stats failed");
      setStats(res.data.data);
    } catch (e: any) {
      setStats(null);
      msgApi.error(e?.message || "Không tải được thống kê kỳ");
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchRoomSemesterStats = async (sid: number) => {
    setLoadingRooms(true);
    try {
      const res = await apiClient.get<ApiResponse<RoomSemesterStat[]>>(
        `/room-semester-stats`,
        { params: { semesterId: sid } }
      );
      if (!res.data.success)
        throw new Error(res.data.message || "Fetch room stats failed");
      setRoomsRaw(res.data.data || []);
    } catch (e: any) {
      setRoomsRaw([]);
      msgApi.error(e?.message || "Không tải được danh sách phòng theo kỳ");
    } finally {
      setLoadingRooms(false);
    }
  };

  const reloadAll = async () => {
    if (!semesterId) return;
    await Promise.all([
      fetchStats(semesterId),
      fetchRoomSemesterStats(semesterId),
    ]);
  };

  /** =============== Effects =============== */
  useEffect(() => {
    fetchSemesters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!semesterId) return;
    fetchStats(semesterId);
    fetchRoomSemesterStats(semesterId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semesterId]);

  /** =============== Derived =============== */
  const roomsAttention: RoomAttentionRow[] = useMemo(() => {
    return roomsRaw.map((r) => {
      const capacity = Number(r.roomTypeCapacity || 0);
      const available = Number(r.available || 0);
      const occupied = Math.max(0, capacity - available);

      return {
        key: String(r.roomId),
        roomId: r.roomId,
        roomNumber: r.roomNumber,
        gender: r.gender,
        capacity,
        occupied,
        available,
        note: calcNote(capacity, available),
      };
    });
  }, [roomsRaw]);

  const filteredRoomsAttention = useMemo(() => {
    const k = keyword.trim();
    if (!k) return roomsAttention;
    return roomsAttention.filter((r) => r.roomNumber.includes(k));
  }, [roomsAttention, keyword]);

  const occupancyRate = useMemo(() => {
    if (!stats || stats.totalBeds <= 0) return 0;
    return Math.round((stats.occupiedBeds / stats.totalBeds) * 100);
  }, [stats]);

  /** =============== Table =============== */
  const roomAttentionColumns: ColumnsType<RoomAttentionRow> = [
    { title: "Phòng", dataIndex: "roomNumber", key: "roomNumber", width: 100 },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      width: 120,
      render: (g) => genderTag(g),
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
      key: "capacity",
      align: "right",
      width: 110,
      render: (v) => <Tag>{v}</Tag>,
    },
    {
      title: "Đang ở",
      dataIndex: "occupied",
      key: "occupied",
      align: "right",
      width: 110,
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: "Còn trống",
      dataIndex: "available",
      key: "available",
      align: "right",
      width: 110,
      render: (v) => <Tag color="green">{v}</Tag>,
    },
  ];

  const headerLoading = loadingSemesters || !semesterId;
  const kpiLoading = loadingStats || !stats;
  const tableLoading = loadingRooms;

  return (
    <div style={{ padding: 16 }}>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        {/* Header */}
        <Card style={{ borderRadius: 16 }}>
          <Space
            style={{ justifyContent: "space-between", width: "100%" }}
            wrap
          >
            <Space direction="vertical" size={2}>
              <Title level={4} style={{ margin: 0 }}>
                Dashboard KTX (STAFF) — Thống kê theo kỳ
              </Title>

              {selectedSemester ? (
                <Text type="secondary">
                  Thời gian ở: <Text strong>{selectedSemester.startDate}</Text>{" "}
                  → <Text strong>{selectedSemester.endDate}</Text>
                </Text>
              ) : (
                <Text type="secondary">Đang tải thông tin học kỳ...</Text>
              )}
            </Space>

            <Space wrap>
              <Text type="secondary">Học kỳ:</Text>
              <Select
                style={{ width: 280 }}
                value={semesterId ?? undefined}
                loading={loadingSemesters}
                disabled={loadingSemesters}
                onChange={(v) => setSemesterId(v)}
                options={semesters.map((s) => ({
                  value: s.id,
                  label: `${s.code}${s.current ? "" : ""} (${s.startDate} → ${
                    s.endDate
                  })`,
                }))}
                placeholder="Chọn học kỳ"
              />
            </Space>
          </Space>

          <Divider style={{ margin: "12px 0" }} />

          {/* KPI cards */}
          <Spin spinning={headerLoading}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Card size="small" style={{ borderRadius: 14 }}>
                  <Space align="start">
                    <HomeOutlined style={{ fontSize: 20 }} />
                    <div style={{ width: "100%" }}>
                      <Statistic
                        title="Phòng (tổng)"
                        value={stats?.totalRooms ?? 0}
                      />
                      <Text type="secondary">
                        Tổng chỗ: {stats?.totalBeds ?? 0}
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} md={8}>
                <Card size="small" style={{ borderRadius: 14 }}>
                  <Space align="start">
                    <TeamOutlined style={{ fontSize: 20 }} />
                    <div style={{ width: "100%" }}>
                      <Statistic
                        title="Số người đang ở"
                        value={stats?.occupiedBeds ?? 0}
                      />
                      <Text type="secondary">
                        Nam: {stats?.maleOccupied ?? 0} • Nữ:{" "}
                        {stats?.femaleOccupied ?? 0}
                      </Text>
                      <Progress
                        percent={kpiLoading ? 0 : occupancyRate}
                        style={{ marginTop: 8 }}
                      />
                      <Text type="secondary">
                        Tỷ lệ lấp đầy: {kpiLoading ? "-" : `${occupancyRate}%`}
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} md={8}>
                <Card size="small" style={{ borderRadius: 14 }}>
                  <Space align="start">
                    <HomeOutlined style={{ fontSize: 20 }} />
                    <div style={{ width: "100%" }}>
                      <Statistic
                        title="Chỗ còn trống"
                        value={stats?.availableBeds ?? 0}
                      />
                      <Text type="secondary">
                        Tổng chỗ: {stats?.totalBeds ?? 0}
                      </Text>
                      <Progress
                        percent={
                          kpiLoading ? 0 : Math.max(0, 100 - occupancyRate)
                        }
                        style={{ marginTop: 8 }}
                      />
                      <Text type="secondary">
                        Tỷ lệ trống:{" "}
                        {kpiLoading
                          ? "-"
                          : `${Math.max(0, 100 - occupancyRate)}%`}
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>
            </Row>

            <Row gutter={[12, 12]} style={{ marginTop: 12 }}>
              <Col xs={24} md={24}>
                <Card size="small" style={{ borderRadius: 14 }}>
                  <Space align="start">
                    <DollarOutlined style={{ fontSize: 20 }} />
                    <div style={{ width: "100%" }}>
                      <Statistic
                        title="Tổng tiền phòng đã thu"
                        value={formatVnd(stats?.roomFeePaid ?? 0)}
                      />
                      <Text type="secondary">
                        Doanh thu theo kỳ {selectedSemester?.code ?? ""}
                      </Text>
                    </div>
                  </Space>
                </Card>
              </Col>
            </Row>
          </Spin>
        </Card>

        {/* Rooms attention */}
        <Card style={{ borderRadius: 16 }} title="Phòng cần chú ý">
          <Space
            wrap
            style={{ justifyContent: "space-between", width: "100%" }}
          >
            <Space wrap>
              <Input
                style={{ width: 260 }}
                prefix={<SearchOutlined />}
                placeholder="Tìm theo số phòng (VD: 101)"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                allowClear
              />
              <Text type="secondary">
                Tổng: <Text strong>{roomsAttention.length}</Text> • Hiển thị:{" "}
                <Text strong>{filteredRoomsAttention.length}</Text>
              </Text>
            </Space>
          </Space>

          <Divider style={{ margin: "12px 0" }} />

          <Table
            rowKey="key"
            columns={roomAttentionColumns}
            dataSource={filteredRoomsAttention}
            loading={tableLoading}
            pagination={{ pageSize: 8 }}
          />
        </Card>
      </Space>
    </div>
  );
}
