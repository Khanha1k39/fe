// import React, { useEffect, useMemo, useState } from "react";
// import {
//   Card,
//   Typography,
//   Space,
//   Select,
//   Button,
//   Table,
//   Tag,
//   Modal,
//   Row,
//   Col,
//   Divider,
//   message,
//   Tabs,
//   Tooltip,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import {
//   ThunderboltOutlined,
//   EyeOutlined,
//   CreditCardOutlined,
//   CheckCircleOutlined,
//   ClockCircleOutlined,
//   InfoCircleOutlined,
// } from "@ant-design/icons";
// import apiClient from "@/services/api/axiosService";

// const { Title, Text } = Typography;

// type BillStatus = "UNPAID" | "PAID" | "PENDING";

// type SemesterOption = {
//   id: number;
//   label: string; // "HK1 2025-2026"
// };

// type ElectricityBillRow = {
//   id: number;
//   semesterId: number;
//   year: number;
//   month: number; // vẫn giữ trong data để hiển thị theo từng tháng
//   roomNumber: string;

//   oldReading: number;
//   newReading: number;
//   kwh: number;

//   unitPriceVnd: number; // VND/kWh
//   amountVnd: number;

//   status: BillStatus;
//   createdAt: string;
//   paidAt?: string;

//   paymentMethod?: "VNPAY" | "CASH";
// };

// function formatVnd(n: number) {
//   return n.toLocaleString("vi-VN") + " VND";
// }
// function pad2(n: number) {
//   return String(n).padStart(2, "0");
// }
// function formatDateTime(iso: string) {
//   const d = new Date(iso);
//   return `${pad2(d.getDate())}/${pad2(
//     d.getMonth() + 1
//   )}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
// }
// function statusTag(status: BillStatus) {
//   return status === "PAID" ? (
//     <Tag icon={<CheckCircleOutlined />} color="green">
//       Đã thanh toán
//     </Tag>
//   ) : (
//     <Tag icon={<ClockCircleOutlined />} color="gold">
//       Chưa thanh toán
//     </Tag>
//   );
// }

// export default function StudentElectricityBillsPage() {
//   const [semesters, setSemesters] = useState<SemesterOption[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [tab, setTab] = useState("UNPAID");

//   useEffect(() => {
//     let mounted = true;

//     (async () => {
//       setLoading(true);
//       try {
//         const res = await apiClient.get(
//           "http://localhost:8080/api/student/registrations"
//         );

//         if (!res.data.success) {
//           message.error(res.data.message || "Không lấy được danh sách học kỳ");
//           return;
//         }

//         const options: SemesterOption[] = (res.data.data || []).map((s) => ({
//           id: s.semesterId,
//           label: s.label ?? s.name ?? s.semesterCode,
//         }));

//         if (mounted) setSemesters(options);
//       } catch (err: any) {
//         message.error(err?.response?.data?.message || "Lỗi gọi API học kỳ");
//       } finally {
//         if (mounted) setLoading(false);
//       }
//     })();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   // Filters: chỉ Kỳ + Năm
//   const [semesterId, setSemesterId] = useState<number>(101);
//   const [year, setYear] = useState<number>(2025);

//   // Tabs
//   const [activeTab, setActiveTab] = useState<BillStatus>("UNPAID");

//   // Hardcode bills theo phòng
//   // const [bills, setBills] = useState<ElectricityBillRow[]>(() => {
//   //   const base = Date.now();
//   //   return [
//   //     {
//   //       id: 5001,
//   //       semesterId: 101,
//   //       year: 2025,
//   //       month: 11,
//   //       roomNumber: "105",
//   //       oldReading: 1320,
//   //       newReading: 1387,
//   //       kwh: 67,
//   //       unitPriceVnd: 3500,
//   //       amountVnd: 234_500,
//   //       status: "UNPAID",
//   //       createdAt: new Date(base - 2 * 60 * 60 * 1000).toISOString(),
//   //     },
//   //     {
//   //       id: 5002,
//   //       semesterId: 101,
//   //       year: 2025,
//   //       month: 10,
//   //       roomNumber: "105",
//   //       oldReading: 1255,
//   //       newReading: 1320,
//   //       kwh: 65,
//   //       unitPriceVnd: 3500,
//   //       amountVnd: 227_500,
//   //       status: "PAID",
//   //       paymentMethod: "VNPAY",
//   //       createdAt: new Date(base - 15 * 24 * 60 * 60 * 1000).toISOString(),
//   //       paidAt: new Date(
//   //         base - 15 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000
//   //       ).toISOString(),
//   //     },
//   //     {
//   //       id: 5003,
//   //       semesterId: 101,
//   //       year: 2025,
//   //       month: 9,
//   //       roomNumber: "105",
//   //       oldReading: 1180,
//   //       newReading: 1255,
//   //       kwh: 75,
//   //       unitPriceVnd: 3500,
//   //       amountVnd: 262_500,
//   //       status: "PAID",
//   //       paymentMethod: "CASH",
//   //       createdAt: new Date(base - 45 * 24 * 60 * 60 * 1000).toISOString(),
//   //       paidAt: new Date(base - 44 * 24 * 60 * 60 * 1000).toISOString(),
//   //     },
//   //     {
//   //       id: 5004,
//   //       semesterId: 101,
//   //       year: 2024,
//   //       month: 12,
//   //       roomNumber: "105",
//   //       oldReading: 1100,
//   //       newReading: 1180,
//   //       kwh: 80,
//   //       unitPriceVnd: 3500,
//   //       amountVnd: 280_000,
//   //       status: "PAID",
//   //       paymentMethod: "VNPAY",
//   //       createdAt: new Date(base - 370 * 24 * 60 * 60 * 1000).toISOString(),
//   //       paidAt: new Date(
//   //         base - 370 * 24 * 60 * 60 * 1000 + 15 * 60 * 1000
//   //       ).toISOString(),
//   //     },
//   //   ];
//   // });

//   // Filtered list: lọc theo semesterId + year
//   const filtered = useMemo(() => {
//     return bills
//       .filter((b) => b.semesterId === semesterId && b.year === year)
//       .sort((a, b) => b.month - a.month);
//   }, [bills, semesterId, year]);

//   const listByTab = useMemo(() => {
//     return filtered.filter((b) => b.status === activeTab);
//   }, [filtered, activeTab]);

//   // Detail modal
//   const [openDetail, setOpenDetail] = useState(false);
//   const [selected, setSelected] = useState<ElectricityBillRow | null>(null);

//   // Pay modal (VNPAY only)
//   const [openPay, setOpenPay] = useState(false);
//   const [loadingPay, setLoadingPay] = useState(false);

//   const openDetailModal = (row: ElectricityBillRow) => {
//     setSelected(row);
//     setOpenDetail(true);
//   };

//   const openPayModal = (row: ElectricityBillRow) => {
//     setSelected(row);
//     setOpenPay(true);
//   };

//   const doPayVnpay = async () => {
//     if (!selected) return;

//     if (selected.status !== "UNPAID") {
//       message.warning("Hóa đơn đã được thanh toán.");
//       setOpenPay(false);
//       return;
//     }

//     try {
//       setLoadingPay(true);

//       // TODO: backend check chống thanh toán 2 lần (idempotent)
//       // POST /student/electricity-bills/{id}/vnpay -> redirectUrl
//       await new Promise((r) => setTimeout(r, 700));

//       message.success(
//         "Tạo thanh toán VNPAY thành công (demo). Chuyển hướng..."
//       );
//       // window.location.href = redirectUrl

//       // Demo: mark paid ngay UI
//       setBills((prev) =>
//         prev.map((x) =>
//           x.id === selected.id
//             ? {
//                 ...x,
//                 status: "PAID",
//                 paidAt: new Date().toISOString(),
//                 paymentMethod: "VNPAY",
//               }
//             : x
//         )
//       );

//       setOpenPay(false);
//     } finally {
//       setLoadingPay(false);
//     }
//   };

//   const columns: ColumnsType<ElectricityBillRow> = [
//     {
//       title: "Tháng",
//       key: "ym",
//       width: 90,
//       align: "center",
//       render: (_, r) => `${pad2(r.month)}/${r.year}`,
//     },
//     {
//       title: "Phòng",
//       dataIndex: "roomNumber",
//       width: 90,
//       align: "center",
//     },
//     {
//       title: "Số cũ",
//       dataIndex: "oldReading",
//       align: "center",
//       width: 110,
//     },
//     {
//       title: "Số mới",
//       dataIndex: "newReading",
//       align: "center",
//       width: 110,
//     },
//     {
//       title: "kWh",
//       dataIndex: "kwh",
//       align: "center",
//       width: 90,
//       render: (v: number) => <Tag style={{ borderRadius: 8 }}>{v}</Tag>,
//     },
//     {
//       title: "Đơn giá",
//       dataIndex: "unitPriceVnd",
//       align: "center",
//       width: 140,
//       render: (v: number) => `${v.toLocaleString("vi-VN")} VND/kWh`,
//     },
//     {
//       title: "Thành tiền",
//       dataIndex: "amountVnd",
//       align: "right",
//       width: 140,
//       render: (v: number) => <Text strong>{formatVnd(v)}</Text>,
//     },
//     {
//       title: "Trạng thái",
//       dataIndex: "status",
//       align: "center",
//       width: 150,
//       render: (s: BillStatus) => statusTag(s),
//     },
//     {
//       title: "Thao tác",
//       key: "action",
//       fixed: "right",
//       width: 210,
//       align: "center",
//       render: (_, r) => (
//         <Space>
//           <Button icon={<EyeOutlined />} onClick={() => openDetailModal(r)}>
//             Chi tiết
//           </Button>

//           {r.status === "UNPAID" ? (
//             <>
//               <Button
//                 type="primary"
//                 icon={<CreditCardOutlined />}
//                 onClick={() => openPayModal(r)}
//               >
//                 VNPAY
//               </Button>

//               <Tooltip title="Thanh toán tiền mặt: Sinh viên xuống gặp BQL tòa nhà để đóng tiền điện.">
//                 <InfoCircleOutlined
//                   style={{ fontSize: 18, color: "rgba(0,0,0,0.45)" }}
//                 />
//               </Tooltip>
//             </>
//           ) : (
//             <Button disabled icon={<CheckCircleOutlined />}>
//               Đã trả
//             </Button>
//           )}
//         </Space>
//       ),
//     },
//   ];

//   const totalUnpaid = useMemo(() => {
//     return filtered
//       .filter((b) => b.status === "UNPAID")
//       .reduce((sum, b) => sum + b.amountVnd, 0);
//   }, [filtered]);

//   return (
//     <div style={{ padding: 16 }}>
//       <Card style={{ borderRadius: 16 }}>
//         <Space direction="vertical" size={12} style={{ width: "100%" }}>
//           <Space align="baseline" wrap>
//             <ThunderboltOutlined />
//             <Title level={4} style={{ margin: 0 }}>
//               Hóa đơn tiền điện (theo phòng)
//             </Title>
//           </Space>

//           <div
//             style={{
//               display: "flex",
//               gap: 12,
//               flexWrap: "wrap",
//               alignItems: "end",
//             }}
//           >
//             <div style={{ minWidth: 240 }}>
//               <Text type="secondary">Kỳ:</Text>
//               <Select
//                 value={semesterId}
//                 onChange={setSemesterId}
//                 style={{ width: "100%", marginTop: 6 }}
//                 options={semesters.map((s) => ({
//                   value: s.id,
//                   label: s.label,
//                 }))}
//               />
//             </div>
//           </div>

//           <Divider style={{ margin: "8px 0" }} />

//           {/* Quick stats */}
//           <Row gutter={[12, 12]}>
//             <Col xs={24} md={12}>
//               <Card style={{ borderRadius: 14 }} size="small">
//                 <Text type="secondary">Tổng chưa thanh toán</Text>
//                 <div>
//                   <Text strong style={{ fontSize: 18 }}>
//                     {formatVnd(totalUnpaid)}
//                   </Text>
//                 </div>
//               </Card>
//             </Col>
//           </Row>

//           <Tabs
//             activeKey={activeTab}
//             onChange={(k) => setActiveTab(k as BillStatus)}
//             items={[
//               {
//                 key: "UNPAID",
//                 label: "Chờ thanh toán",
//                 children: (
//                   <Table
//                     rowKey="id"
//                     columns={columns}
//                     dataSource={listByTab}
//                     pagination={{ pageSize: 10 }}
//                     scroll={{ x: 1100 }}
//                   />
//                 ),
//               },
//               {
//                 key: "PAID",
//                 label: "Đã thanh toán",
//                 children: (
//                   <Table
//                     rowKey="id"
//                     columns={columns}
//                     dataSource={listByTab}
//                     pagination={{ pageSize: 10 }}
//                     scroll={{ x: 1100 }}
//                   />
//                 ),
//               },
//             ]}
//           />
//         </Space>
//       </Card>

//       {/* Detail modal */}
//       <Modal
//         open={openDetail}
//         onCancel={() => setOpenDetail(false)}
//         footer={<Button onClick={() => setOpenDetail(false)}>Đóng</Button>}
//         title="Chi tiết hóa đơn tiền điện"
//       >
//         {selected && (
//           <Space direction="vertical" style={{ width: "100%" }} size={10}>
//             <Row gutter={[8, 8]}>
//               <Col span={12}>
//                 <Text type="secondary">Phòng</Text>
//                 <div>
//                   <Text strong>{selected.roomNumber}</Text>
//                 </div>
//               </Col>
//               <Col span={12}>
//                 <Text type="secondary">Kỳ / Tháng</Text>
//                 <div>
//                   <Text strong>
//                     {semesters.find((s) => s.id === selected.semesterId)?.label}{" "}
//                     — {pad2(selected.month)}/{selected.year}
//                   </Text>
//                 </div>
//               </Col>

//               <Col span={12}>
//                 <Text type="secondary">Chỉ số cũ</Text>
//                 <div>
//                   <Text strong>{selected.oldReading}</Text>
//                 </div>
//               </Col>
//               <Col span={12}>
//                 <Text type="secondary">Chỉ số mới</Text>
//                 <div>
//                   <Text strong>{selected.newReading}</Text>
//                 </div>
//               </Col>

//               <Col span={12}>
//                 <Text type="secondary">Sản lượng (kWh)</Text>
//                 <div>
//                   <Tag style={{ borderRadius: 8 }}>{selected.kwh} kWh</Tag>
//                 </div>
//               </Col>
//               <Col span={12}>
//                 <Text type="secondary">Đơn giá</Text>
//                 <div>
//                   <Text strong>
//                     {selected.unitPriceVnd.toLocaleString("vi-VN")} VND/kWh
//                   </Text>
//                 </div>
//               </Col>

//               <Col span={24}>
//                 <Divider style={{ margin: "8px 0" }} />
//               </Col>

//               <Col span={12}>
//                 <Text type="secondary">Thành tiền</Text>
//                 <div>
//                   <Text strong style={{ fontSize: 16 }}>
//                     {formatVnd(selected.amountVnd)}
//                   </Text>
//                 </div>
//               </Col>
//               <Col span={12}>
//                 <Text type="secondary">Trạng thái</Text>
//                 <div>{statusTag(selected.status)}</div>
//               </Col>

//               <Col span={24}>
//                 <Text type="secondary">Tạo lúc</Text>
//                 <div>{formatDateTime(selected.createdAt)}</div>
//               </Col>

//               {selected.paidAt && (
//                 <Col span={24}>
//                   <Text type="secondary">Thanh toán lúc</Text>
//                   <div>{formatDateTime(selected.paidAt)}</div>
//                 </Col>
//               )}

//               {selected.paymentMethod && (
//                 <Col span={24}>
//                   <Text type="secondary">Phương thức</Text>
//                   <div>
//                     <Text strong>{selected.paymentMethod}</Text>
//                   </div>
//                 </Col>
//               )}
//             </Row>
//           </Space>
//         )}
//       </Modal>

//       {/* Pay modal (VNPAY only) */}
//       <Modal
//         open={openPay}
//         onCancel={() => setOpenPay(false)}
//         onOk={doPayVnpay}
//         confirmLoading={loadingPay}
//         okText="Thanh toán VNPAY"
//         cancelText="Hủy"
//         title="Thanh toán VNPAY"
//       >
//         {selected && (
//           <Space direction="vertical" style={{ width: "100%" }}>
//             <Text>
//               Hóa đơn tháng{" "}
//               <Text strong>
//                 {pad2(selected.month)}/{selected.year}
//               </Text>{" "}
//               — Phòng <Text strong>{selected.roomNumber}</Text>
//             </Text>
//             <Text>
//               Số tiền: <Text strong>{formatVnd(selected.amountVnd)}</Text>
//             </Text>
//             <Text type="secondary">
//               Sau khi xác nhận, hệ thống sẽ chuyển hướng sang cổng VNPAY.
//             </Text>
//           </Space>
//         )}
//       </Modal>
//     </div>
//   );
// }

import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  Typography,
  Space,
  Select,
  Button,
  Table,
  Tag,
  Modal,
  Row,
  Col,
  Divider,
  message,
  Tabs,
  Tooltip,
  Descriptions,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ThunderboltOutlined,
  EyeOutlined,
  CreditCardOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  InfoCircleOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";

const { Title, Text } = Typography;

type BillStatus = "UNPAID" | "PAID" | "PENDING";
type PaymentMethod = "VNPAY" | "CASH";

type SemesterOption = {
  id: number;
  label: string;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode?: string | null;
};

type ElectricityBillDto = {
  id: number;
  semesterId: number;
  semesterCode: string;
  roomId: number;
  roomNumber: string;

  billingYear: number;
  billingMonth: number;

  previousIndexKwh: number;
  currentIndexKwh: number;

  unitPrice: number;
  amount: number;

  status: BillStatus;

  paymentExpiresAt: string | null;
  paidAt: string | null;

  studentFullName: string | null;
  collectedByStaffFullName: string | null;

  createdAt: string;
  updatedAt: string;
};

type ElectricityBillRow = {
  id: number;
  semesterId: number;
  semesterCode: string;
  roomId: number;

  year: number;
  month: number;
  roomNumber: string;

  oldReading: number;
  newReading: number;
  kwh: number;

  unitPriceVnd: number;
  amountVnd: number;

  status: BillStatus;
  createdAt: string;
  updatedAt: string;
  paidAt?: string | null;
  paymentExpiresAt?: string | null;

  paymentMethod?: PaymentMethod;
  studentFullName?: string | null;
  collectedByStaffFullName?: string | null;
};

function formatVnd(n: number) {
  return (n || 0).toLocaleString("vi-VN") + " VND";
}
function pad2(n: number) {
  return String(n).padStart(2, "0");
}
function formatDateTime(iso?: string | null) {
  if (!iso) return "-";
  const d = new Date(iso);
  return `${pad2(d.getDate())}/${pad2(
    d.getMonth() + 1
  )}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function statusTag(status: BillStatus) {
  if (status === "PAID") {
    return (
      <Tag icon={<CheckCircleOutlined />} color="green">
        Đã thanh toán
      </Tag>
    );
  }
  if (status === "PENDING") {
    return (
      <Tag icon={<SyncOutlined spin />} color="blue">
        Đang xử lý
      </Tag>
    );
  }
  return (
    <Tag icon={<ClockCircleOutlined />} color="gold">
      Chờ thanh toán
    </Tag>
  );
}

function dtoToRow(dto: ElectricityBillDto): ElectricityBillRow {
  const oldReading = Number(dto.previousIndexKwh ?? 0);
  const newReading = Number(dto.currentIndexKwh ?? 0);
  const kwh = Math.max(0, newReading - oldReading);

  const unitPriceVnd = Number(dto.unitPrice ?? 0);
  const amountVnd = Number(dto.amount ?? kwh * unitPriceVnd);

  // Suy ra paymentMethod (vì backend chưa trả):
  // - PAID + có staff thu => CASH
  // - PAID + không có staff => VNPAY
  const paymentMethod: PaymentMethod | undefined =
    dto.status === "PAID"
      ? dto.collectedByStaffFullName
        ? "CASH"
        : "VNPAY"
      : undefined;

  return {
    id: dto.id,
    semesterId: dto.semesterId,
    semesterCode: dto.semesterCode,
    roomId: dto.roomId,

    year: dto.billingYear,
    month: dto.billingMonth,
    roomNumber: dto.roomNumber,

    oldReading,
    newReading,
    kwh,

    unitPriceVnd,
    amountVnd,

    status: dto.status,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    paidAt: dto.paidAt,
    paymentExpiresAt: dto.paymentExpiresAt,

    paymentMethod,
    studentFullName: dto.studentFullName,
    collectedByStaffFullName: dto.collectedByStaffFullName,
  };
}

export default function StudentElectricityBillsPage() {
  const [semesters, setSemesters] = useState<SemesterOption[]>([]);
  const [semesterLoading, setSemesterLoading] = useState(false);

  const [semesterId, setSemesterId] = useState<number>();
  const [activeTab, setActiveTab] = useState<BillStatus>("UNPAID");

  const [bills, setBills] = useState<ElectricityBillRow[]>([]);
  const [loadingBills, setLoadingBills] = useState(false);

  // Detail modal
  const [openDetail, setOpenDetail] = useState(false);
  const [selected, setSelected] = useState<ElectricityBillRow | null>(null);

  // Pay modal (VNPAY) — giữ lại
  const [openPay, setOpenPay] = useState(false);
  const [loadingPay, setLoadingPay] = useState(false);

  // 1) Fetch semesters
  useEffect(() => {
    let mounted = true;

    (async () => {
      setSemesterLoading(true);
      try {
        const res = await apiClient.get<ApiResponse<any[]>>(
          "http://localhost:8080/api/student/registrations"
        );

        if (!res.data.success) {
          message.error(res.data.message || "Không lấy được danh sách học kỳ");
          return;
        }

        const options: SemesterOption[] = (res.data.data || []).map((s) => ({
          id: s.semesterId,
          label: s.label ?? s.name ?? s.semesterCode,
        }));

        if (mounted) {
          setSemesters(options);
          if (options.length > 0) setSemesterId(options[0].id);
        }
      } catch (err: any) {
        message.error(err?.response?.data?.message || "Lỗi gọi API học kỳ");
      } finally {
        if (mounted) setSemesterLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // 2) Fetch bills theo tab
  useEffect(() => {
    if (!semesterId) return;

    const controller = new AbortController();

    (async () => {
      setLoadingBills(true);
      try {
        const res = await apiClient.get<ApiResponse<ElectricityBillDto[]>>(
          "http://localhost:8080/api/student/electricity-bills",
          {
            params: { semesterId, status: activeTab },
            signal: controller.signal,
          }
        );

        if (!res.data.success) {
          message.error(res.data.message || "Không lấy được danh sách hóa đơn");
          return;
        }

        const rows = (res.data.data || []).map(dtoToRow);
        rows.sort((a, b) => b.year - a.year || b.month - a.month);
        setBills(rows);
      } catch (err: any) {
        if (err?.name === "CanceledError") return;
        message.error(
          err?.response?.data?.message || "Lỗi gọi API hóa đơn điện"
        );
      } finally {
        setLoadingBills(false);
      }
    })();

    return () => controller.abort();
  }, [semesterId, activeTab]);

  const openDetailModal = (row: ElectricityBillRow) => {
    setSelected(row);
    setOpenDetail(true);
  };

  const openPayModal = (row: ElectricityBillRow) => {
    setSelected(row);
    setOpenPay(true);
  };

  // GIỮ NGUYÊN handler VNPAY (demo)
  const doPayVnpay = async () => {
    if (!selected) return;

    if (selected.status !== "UNPAID") {
      message.warning("Hóa đơn không ở trạng thái UNPAID.");
      setOpenPay(false);
      return;
    }

    try {
      setLoadingPay(true);

      // TODO: thay endpoint thật
      // const res = await apiClient.post<ApiResponse<{ redirectUrl: string }>>(
      //   `http://localhost:8080/api/student/electricity-bills/${selected.id}/vnpay`
      // );
      // if (!res.data.success) throw new Error(res.data.message);
      // window.location.href = res.data.data.redirectUrl;

      await new Promise((r) => setTimeout(r, 700));
      message.success("Tạo thanh toán VNPAY thành công (demo).");
      setOpenPay(false);

      // refetch list (nếu backend update status sau returnUrl thì bạn gọi lại khi quay về)
      setActiveTab((prev) => prev);
    } catch (e: any) {
      message.error(e?.message || "Không thể tạo thanh toán VNPAY");
    } finally {
      setLoadingPay(false);
    }
  };

  const columns = useMemo<ColumnsType<ElectricityBillRow>>(() => {
    const cols: ColumnsType<ElectricityBillRow> = [
      {
        title: "Tháng",
        key: "ym",
        width: 90,
        align: "center",
        render: (_, r) => `${pad2(r.month)}/${r.year}`,
      },
      {
        title: "Phòng",
        dataIndex: "roomNumber",
        width: 90,
        align: "center",
      },
      {
        title: "kWh",
        dataIndex: "kwh",
        align: "center",
        width: 90,
        render: (v: number) => (
          <Tag style={{ borderRadius: 8 }}>{v.toLocaleString("vi-VN")}</Tag>
        ),
      },
      {
        title: "Đơn giá",
        dataIndex: "unitPriceVnd",
        align: "center",
        width: 140,
        render: (v: number) => `${(v || 0).toLocaleString("vi-VN")} VND/kWh`,
      },
      {
        title: "Thành tiền",
        dataIndex: "amountVnd",
        align: "right",
        width: 150,
        render: (v: number) => <Text strong>{formatVnd(v || 0)}</Text>,
      },
      {
        title: "Trạng thái",
        dataIndex: "status",
        align: "center",
        width: 150,
        render: (s: BillStatus) => statusTag(s),
      },
      {
        title: "Thao tác",
        key: "action",
        fixed: "right",
        width: 230,
        align: "center",
        render: (_, r) => (
          <Space>
            <Button icon={<EyeOutlined />} onClick={() => openDetailModal(r)}>
              Chi tiết
            </Button>

            {r.status === "UNPAID" ? (
              <>
                <Button
                  type="primary"
                  icon={<CreditCardOutlined />}
                  onClick={() => openPayModal(r)}
                >
                  VNPAY
                </Button>

                <Tooltip title="Thanh toán tiền mặt: Sinh viên xuống gặp BQL tòa nhà để đóng tiền điện.">
                  <InfoCircleOutlined
                    style={{ fontSize: 18, color: "rgba(0,0,0,0.45)" }}
                  />
                </Tooltip>
              </>
            ) : (
              <Button disabled icon={<CheckCircleOutlined />}>
                Đã trả
              </Button>
            )}
          </Space>
        ),
      },
    ];

    return cols;
  }, []);

  // helper hiển thị “người thanh toán” theo rule bạn muốn
  const paidByName = useMemo(() => {
    if (!selected) return "-";
    if (selected.status !== "PAID") return "-";

    // CASH => staff, VNPAY => student
    return selected.paymentMethod === "CASH"
      ? selected.collectedByStaffFullName ?? "-"
      : selected.studentFullName ?? "-";
  }, [selected]);

  const paymentMethodLabel = useMemo(() => {
    if (!selected) return "-";
    if (selected.status !== "PAID") return "-";
    return selected.paymentMethod === "CASH" ? "Tiền mặt" : "VNPAY";
  }, [selected]);

  return (
    <div style={{ padding: 16 }}>
      <Card style={{ borderRadius: 16 }}>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Space align="baseline" wrap>
            <ThunderboltOutlined />
            <Title level={4} style={{ margin: 0 }}>
              Hóa đơn tiền điện
            </Title>
          </Space>

          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "end",
            }}
          >
            <div style={{ minWidth: 240 }}>
              <Text type="secondary">Kỳ:</Text>
              <Select
                loading={semesterLoading}
                value={semesterId}
                onChange={setSemesterId}
                style={{ width: "100%", marginTop: 6 }}
                options={semesters.map((s) => ({
                  value: s.id,
                  label: s.label,
                }))}
              />
            </div>
          </div>

          <Divider style={{ margin: "8px 0" }} />

          <Tabs
            activeKey={activeTab}
            onChange={(k) => setActiveTab(k as BillStatus)}
            items={[
              {
                key: "UNPAID",
                label: "Chờ thanh toán",
                children: (
                  <Table
                    rowKey="id"
                    loading={loadingBills}
                    columns={columns}
                    dataSource={bills}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1200 }}
                  />
                ),
              },
              {
                key: "PENDING",
                label: "Đang xử lý",
                children: (
                  <Table
                    rowKey="id"
                    loading={loadingBills}
                    columns={columns}
                    dataSource={bills}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1200 }}
                  />
                ),
              },
              {
                key: "PAID",
                label: "Đã thanh toán",
                children: (
                  <Table
                    rowKey="id"
                    loading={loadingBills}
                    columns={columns}
                    dataSource={bills}
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1200 }}
                  />
                ),
              },
            ]}
          />
        </Space>
      </Card>

      {/* Detail modal — BẬT */}
      <Modal
        open={openDetail}
        onCancel={() => setOpenDetail(false)}
        footer={<Button onClick={() => setOpenDetail(false)}>Đóng</Button>}
        title="Chi tiết hóa đơn tiền điện"
      >
        {selected ? (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Mã hóa đơn">
              #{selected.id}
            </Descriptions.Item>
            <Descriptions.Item label="Kỳ">
              {selected.semesterCode}
            </Descriptions.Item>
            <Descriptions.Item label="Phòng">
              {selected.roomNumber}
            </Descriptions.Item>
            <Descriptions.Item label="Tháng">
              {pad2(selected.month)}/{selected.year}
            </Descriptions.Item>

            <Descriptions.Item label="Chỉ số cũ">
              {selected.oldReading.toLocaleString("vi-VN")}
            </Descriptions.Item>
            <Descriptions.Item label="Chỉ số mới">
              {selected.newReading.toLocaleString("vi-VN")}
            </Descriptions.Item>
            <Descriptions.Item label="Sản lượng (kWh)">
              {selected.kwh.toLocaleString("vi-VN")}
            </Descriptions.Item>

            <Descriptions.Item label="Đơn giá">
              {selected.unitPriceVnd.toLocaleString("vi-VN")} VND/kWh
            </Descriptions.Item>
            <Descriptions.Item label="Thành tiền">
              <Text strong>{formatVnd(selected.amountVnd)}</Text>
            </Descriptions.Item>

            <Descriptions.Item label="Trạng thái">
              {statusTag(selected.status)}
            </Descriptions.Item>

            {selected.status === "PAID" ? (
              <>
                <Descriptions.Item label="Phương thức">
                  {paymentMethodLabel}
                </Descriptions.Item>
                <Descriptions.Item
                  label={`${
                    selected.collectedByStaffFullName
                      ? "Quản lý thu tiền"
                      : "Sinh viên thanh toán"
                  }`}
                >
                  {paidByName}
                </Descriptions.Item>
                <Descriptions.Item label="Thanh toán lúc">
                  {formatDateTime(selected.paidAt ?? null)}
                </Descriptions.Item>
              </>
            ) : (
              <></>
            )}

            <Descriptions.Item label="Tạo lúc">
              {formatDateTime(selected.createdAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Cập nhật">
              {formatDateTime(selected.updatedAt)}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Text type="secondary">Không có dữ liệu.</Text>
        )}
      </Modal>

      {/* Pay modal (VNPAY) — GIỮ NGUYÊN */}
      <Modal
        open={openPay}
        onCancel={() => setOpenPay(false)}
        onOk={doPayVnpay}
        confirmLoading={loadingPay}
        okText="Thanh toán VNPAY"
        cancelText="Hủy"
        title="Thanh toán VNPAY"
      >
        {selected && (
          <Space direction="vertical" style={{ width: "100%" }}>
            <Text>
              Hóa đơn tháng{" "}
              <Text strong>
                {pad2(selected.month)}/{selected.year}
              </Text>{" "}
              — Phòng <Text strong>{selected.roomNumber}</Text>
            </Text>
            <Text>
              Số tiền: <Text strong>{formatVnd(selected.amountVnd)}</Text>
            </Text>
            <Text type="secondary">
              Sau khi xác nhận, hệ thống sẽ chuyển hướng sang cổng VNPAY.
            </Text>
          </Space>
        )}
      </Modal>
    </div>
  );
}
