// import { useMemo, useState } from "react";
// import {
//   App,
//   Button,
//   Card,
//   Col,
//   DatePicker,
//   Divider,
//   Form,
//   Input,
//   InputNumber,
//   Modal,
//   Row,
//   Select,
//   Space,
//   Table,
//   Tag,
//   Typography,
// } from "antd";
// import type { ColumnsType } from "antd/es/table";
// import dayjs, { Dayjs } from "dayjs";

// type BillStatus = "UNPAID" | "PAID_VNPAY" | "PAID_CASH";

// type Semester = { id: number; code: string; name: string };

// type ElectricityBill = {
//   id: number;
//   semesterId: number;
//   year: number;
//   month: number;

//   roomId: number;
//   roomNumber: string;
//   gender: "MALE" | "FEMALE" | "OTHER";

//   prevIndex: number | null;
//   currIndex: number | null;
//   consumptionKwh: number | null;

//   unitPrice: number; // VND/kWh
//   amount: number; // VND

//   status: BillStatus;

//   // cash receipt (mock)
//   collectedAt?: string; // ISO string
//   collectedBy?: string;
//   note?: string;
// };

// type CashCollectValues = {
//   receivedAmount: number;
//   collectedAt: Dayjs;
//   note?: string;
// };

// /** ===== MOCK DATA ===== */
// const MOCK_SEMESTERS: Semester[] = [
//   { id: 1, code: "2025-1", name: "Kỳ 1 năm 2025" },
//   { id: 2, code: "2025-2", name: "Kỳ 2 năm 2025" },
// ];

// const STAFF_NAME = "Staff A"; // mock người thu

// const MOCK_BILLS: ElectricityBill[] = [
//   {
//     id: 9001,
//     semesterId: 1,
//     year: 2025,
//     month: 12,
//     roomId: 101,
//     roomNumber: "101",
//     gender: "MALE",
//     prevIndex: 120,
//     currIndex: 150,
//     consumptionKwh: 30,
//     unitPrice: 3500,
//     amount: 30 * 3500,
//     status: "UNPAID",
//   },
//   {
//     id: 9002,
//     semesterId: 1,
//     year: 2025,
//     month: 12,
//     roomId: 102,
//     roomNumber: "102",
//     gender: "MALE",
//     prevIndex: 88,
//     currIndex: 100,
//     consumptionKwh: 12,
//     unitPrice: 3500,
//     amount: 12 * 3500,
//     status: "PAID_VNPAY",
//   },
//   {
//     id: 9003,
//     semesterId: 1,
//     year: 2025,
//     month: 12,
//     roomId: 201,
//     roomNumber: "201",
//     gender: "FEMALE",
//     prevIndex: 210,
//     currIndex: 250,
//     consumptionKwh: 40,
//     unitPrice: 3500,
//     amount: 40 * 3500,
//     status: "UNPAID",
//   },
//   {
//     id: 9004,
//     semesterId: 2,
//     year: 2025,
//     month: 11,
//     roomId: 202,
//     roomNumber: "202",
//     gender: "FEMALE",
//     prevIndex: null,
//     currIndex: null,
//     consumptionKwh: null,
//     unitPrice: 3500,
//     amount: 0,
//     status: "UNPAID",
//   },
//   {
//     id: 9005,
//     semesterId: 2,
//     year: 2025,
//     month: 11,
//     roomId: 301,
//     roomNumber: "301",
//     gender: "OTHER",
//     prevIndex: 450,
//     currIndex: 460,
//     consumptionKwh: 10,
//     unitPrice: 4000,
//     amount: 10 * 4000,
//     status: "PAID_CASH",
//     collectedAt: dayjs().subtract(5, "day").toISOString(),
//     collectedBy: STAFF_NAME,
//     note: "Thu tại quầy",
//   },
// ];

// /** ===== helpers ===== */
// const genderLabel = (g: ElectricityBill["gender"]) =>
//   g === "MALE" ? "Nam" : g === "FEMALE" ? "Nữ" : "Khác";

// const statusTag = (s: BillStatus) => {
//   if (s === "UNPAID") return <Tag color="red">Chưa thanh toán</Tag>;
//   if (s === "PAID_VNPAY") return <Tag color="blue">Đã thanh toán (VNPay)</Tag>;
//   return <Tag color="green">Đã thu tiền mặt</Tag>;
// };

// type FilterValues = {
//   semesterId?: number;
//   year?: number;
//   month?: number;
//   status?: BillStatus | "ALL";
//   keyword?: string; // phòng
// };

// export default function ElectricityCashCollectionPageMock() {
//   const { message } = App.useApp();
//   const [form] = Form.useForm<FilterValues>();

//   const [bills, setBills] = useState<ElectricityBill[]>(MOCK_BILLS);

//   // modal state
//   const [open, setOpen] = useState(false);
//   const [selectedBill, setSelectedBill] = useState<ElectricityBill | null>(
//     null
//   );
//   const [collectForm] = Form.useForm<CashCollectValues>();
//   const [saving, setSaving] = useState(false);

//   // init defaults
//   useState(() => {
//     form.setFieldsValue({
//       status: "UNPAID",
//       year: dayjs().year(),
//       month: dayjs().month() + 1,
//       semesterId: 1,
//     });
//   });

//   const semesterOptions = useMemo(
//     () =>
//       MOCK_SEMESTERS.map((s) => ({
//         value: s.id,
//         label: `${s.code} • ${s.name}`,
//       })),
//     []
//   );

//   const filters = Form.useWatch([], form);

//   const filteredBills = useMemo(() => {
//     const f = (filters ?? {}) as FilterValues;
//     const kw = (f.keyword ?? "").trim().toLowerCase();

//     return bills.filter((b) => {
//       if (f.semesterId && b.semesterId !== f.semesterId) return false;
//       if (f.year && b.year !== f.year) return false;
//       if (f.month && b.month !== f.month) return false;
//       if (f.status && f.status !== "ALL" && b.status !== f.status) return false;
//       if (kw) {
//         const hit =
//           b.roomNumber.toLowerCase().includes(kw) ||
//           String(b.roomId).includes(kw) ||
//           String(b.id).includes(kw);
//         if (!hit) return false;
//       }
//       return true;
//     });
//   }, [bills, filters]);

//   const summary = useMemo(() => {
//     const total = filteredBills.length;
//     const unpaid = filteredBills.filter((x) => x.status === "UNPAID").length;
//     const paidCash = filteredBills.filter(
//       (x) => x.status === "PAID_CASH"
//     ).length;
//     const paidVnpay = filteredBills.filter(
//       (x) => x.status === "PAID_VNPAY"
//     ).length;

//     const totalUnpaidAmount = filteredBills
//       .filter((x) => x.status === "UNPAID")
//       .reduce((s, x) => s + (x.amount || 0), 0);

//     return { total, unpaid, paidCash, paidVnpay, totalUnpaidAmount };
//   }, [filteredBills]);

//   const openCollectModal = (bill: ElectricityBill) => {
//     setSelectedBill(bill);
//     collectForm.setFieldsValue({
//       receivedAmount: bill.amount,
//       collectedAt: dayjs(),
//       note: "",
//     });
//     setOpen(true);
//   };

//   const onConfirmCollect = async () => {
//     try {
//       const values = await collectForm.validateFields();
//       if (!selectedBill) return;

//       if (values.receivedAmount <= 0) {
//         message.error("Số tiền nhận phải > 0");
//         return;
//       }

//       // mock save delay
//       setSaving(true);
//       await new Promise((r) => setTimeout(r, 500));

//       setBills((prev) =>
//         prev.map((b) => {
//           if (b.id !== selectedBill.id) return b;
//           return {
//             ...b,
//             status: "PAID_CASH",
//             collectedAt: values.collectedAt.toISOString(),
//             collectedBy: STAFF_NAME,
//             note: values.note?.trim() || undefined,
//           };
//         })
//       );

//       message.success("Đã xác nhận thu tiền mặt! (mock)");
//       setOpen(false);
//       setSelectedBill(null);
//       collectForm.resetFields();
//     } catch (e: any) {
//       // ignore validate errors
//     } finally {
//       setSaving(false);
//     }
//   };

//   const columns: ColumnsType<ElectricityBill> = [
//     {
//       title: "Phòng",
//       dataIndex: "roomNumber",
//       key: "roomNumber",
//       width: 110,
//       render: (v) => <Typography.Text strong>{v}</Typography.Text>,
//     },
//     {
//       title: "Kỳ / Tháng",
//       key: "time",
//       width: 150,
//       render: (_, b) => (
//         <Typography.Text>
//           Kỳ {b.semesterId} • {b.month}/{b.year}
//         </Typography.Text>
//       ),
//     },
//     {
//       title: "Giới tính",
//       dataIndex: "gender",
//       key: "gender",
//       width: 110,
//       render: (g) => <Tag>{genderLabel(g)}</Tag>,
//     },
//     {
//       title: "Số điện",
//       key: "index",
//       width: 180,
//       render: (_, b) => {
//         if (b.prevIndex == null || b.currIndex == null) {
//           return (
//             <Typography.Text type="secondary">Chưa có chỉ số</Typography.Text>
//           );
//         }
//         return (
//           <Typography.Text>
//             {b.prevIndex} → {b.currIndex} ({b.consumptionKwh} kWh)
//           </Typography.Text>
//         );
//       },
//     },
//     {
//       title: "Số tiền",
//       dataIndex: "amount",
//       key: "amount",
//       width: 140,
//       render: (v) => (
//         <Typography.Text>
//           {(v ?? 0).toLocaleString("vi-VN")} VND
//         </Typography.Text>
//       ),
//     },
//     {
//       title: "Trạng thái",
//       dataIndex: "status",
//       key: "status",
//       width: 180,
//       render: (s) => statusTag(s),
//     },
//     {
//       title: "Thu tiền",
//       key: "action",
//       width: 140,
//       render: (_, b) => (
//         <Button
//           type="primary"
//           disabled={b.status !== "UNPAID"}
//           onClick={() => openCollectModal(b)}
//         >
//           Thu tiền
//         </Button>
//       ),
//     },
//   ];

//   return (
//     <div style={{ padding: 16 }}>
//       <Row gutter={[16, 16]}>
//         {/* LEFT FILTER */}
//         <Col xs={24} lg={8}>
//           <Card
//             style={{
//               borderRadius: 16,
//               boxShadow: "0 18px 50px rgba(15, 23, 42, 0.06)",
//             }}
//             styles={{ body: { padding: 18 } }}
//           >
//             <Space direction="vertical" size={12} style={{ width: "100%" }}>
//               <div>
//                 <Typography.Title level={4} style={{ margin: 0 }}>
//                   Thu tiền điện (tiền mặt)
//                 </Typography.Title>
//                 <Typography.Text type="secondary">
//                   Mock data • Staff xác nhận đã thu tiền cho hóa đơn chưa thanh
//                   toán
//                 </Typography.Text>
//               </div>

//               <Divider style={{ margin: "8px 0" }} />

//               <Form form={form} layout="vertical" requiredMark={false}>
//                 <Form.Item label="Học kỳ" name="semesterId">
//                   <Select
//                     placeholder="Chọn học kỳ"
//                     options={semesterOptions}
//                     allowClear
//                     showSearch
//                     optionFilterProp="label"
//                   />
//                 </Form.Item>

//                 <Row gutter={12}>
//                   <Col span={12}>
//                     <Form.Item label="Năm" name="year">
//                       <InputNumber
//                         style={{ width: "100%" }}
//                         min={2000}
//                         max={2100}
//                       />
//                     </Form.Item>
//                   </Col>
//                   <Col span={12}>
//                     <Form.Item label="Tháng" name="month">
//                       <InputNumber style={{ width: "100%" }} min={1} max={12} />
//                     </Form.Item>
//                   </Col>
//                 </Row>

//                 <Form.Item label="Trạng thái" name="status">
//                   <Select
//                     options={[
//                       { value: "ALL", label: "Tất cả" },
//                       { value: "UNPAID", label: "Chưa thanh toán" },
//                       { value: "PAID", label: "Đã thanh toán" },
//                     ]}
//                   />
//                 </Form.Item>

//                 <Form.Item label="Tìm phòng" name="keyword">
//                   <Input placeholder="Ví dụ: 201" allowClear />
//                 </Form.Item>

//                 <Divider style={{ margin: "10px 0" }} />
//               </Form>
//             </Space>
//           </Card>
//         </Col>

//         {/* RIGHT TABLE */}
//         <Col xs={24} lg={16}>
//           <Card
//             style={{
//               borderRadius: 16,
//               boxShadow: "0 18px 50px rgba(15, 23, 42, 0.06)",
//             }}
//             styles={{ body: { padding: 18 } }}
//           >
//             <Space direction="vertical" size={12} style={{ width: "100%" }}>
//               <div>
//                 <Typography.Title level={5} style={{ margin: 0 }}>
//                   Danh sách hóa đơn theo phòng
//                 </Typography.Title>
//                 <Typography.Text type="secondary">
//                   Chỉ cho phép “Thu tiền” khi trạng thái = Chưa thanh toán.
//                 </Typography.Text>
//               </div>

//               <Table<ElectricityBill>
//                 rowKey="id"
//                 columns={columns}
//                 dataSource={filteredBills}
//                 pagination={{ pageSize: 8, showSizeChanger: true }}
//                 locale={{ emptyText: "Không có hóa đơn phù hợp filter." }}
//               />
//             </Space>
//           </Card>
//         </Col>
//       </Row>

//       {/* MODAL THU TIỀN */}
//       <Modal
//         open={open}
//         title="Xác nhận thu tiền mặt"
//         onCancel={() => {
//           setOpen(false);
//           setSelectedBill(null);
//         }}
//         onOk={onConfirmCollect}
//         okText="Xác nhận thu"
//         confirmLoading={saving}
//         destroyOnClose
//       >
//         {selectedBill && (
//           <Space direction="vertical" size={10} style={{ width: "100%" }}>
//             <Card
//               size="small"
//               style={{ borderRadius: 12 }}
//               styles={{ body: { padding: 12 } }}
//             >
//               <Space direction="vertical" size={4} style={{ width: "100%" }}>
//                 <Typography.Text>
//                   Phòng: <b>{selectedBill.roomNumber}</b> • BillId:{" "}
//                   <b>{selectedBill.id}</b>
//                 </Typography.Text>
//                 <Typography.Text>
//                   Tháng:{" "}
//                   <b>
//                     {selectedBill.month}/{selectedBill.year}
//                   </b>{" "}
//                   • Trạng thái: {statusTag(selectedBill.status)}
//                 </Typography.Text>
//                 <Typography.Text>
//                   Số tiền phải thu:{" "}
//                   <b>{selectedBill.amount.toLocaleString("vi-VN")} VND</b>
//                 </Typography.Text>
//               </Space>
//             </Card>

//             <Form form={collectForm} layout="vertical" requiredMark={false}>
//               <Form.Item
//                 label="Số tiền nhận"
//                 name="receivedAmount"
//                 rules={[
//                   { required: true, message: "Vui lòng nhập số tiền nhận!" },
//                   { type: "number", min: 1, message: "Số tiền phải > 0" },
//                 ]}
//               >
//                 <InputNumber
//                   style={{ width: "100%" }}
//                   min={1}
//                   step={1000}
//                   addonAfter="VND"
//                 />
//               </Form.Item>

//               <Form.Item
//                 label="Thời gian thu"
//                 name="collectedAt"
//                 rules={[
//                   { required: true, message: "Vui lòng chọn thời gian thu!" },
//                 ]}
//               >
//                 <DatePicker
//                   showTime
//                   style={{ width: "100%" }}
//                   format="YYYY-MM-DD HH:mm"
//                 />
//               </Form.Item>

//               <Form.Item label="Ghi chú" name="note">
//                 <Input.TextArea
//                   rows={3}
//                   placeholder="Ví dụ: Thu tại quầy / sinh viên A nộp..."
//                 />
//               </Form.Item>
//             </Form>
//           </Space>
//         )}
//       </Modal>
//     </div>
//   );
// }

import { useEffect, useMemo, useRef, useState } from "react";
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs, { Dayjs } from "dayjs";

// TODO: đổi import này theo project của bạn
import apiClient from "@/services/api/axiosService";

/** ===== Types theo response backend ===== */
type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode?: string | null;
};

type SemesterDto = {
  id: number;
  code: string;
  startDate?: string;
  endDate?: string;
  regStartAt?: string;
  current?: boolean;
};

type ElectricityBillStatus = "UNPAID" | "PAID" | "PENDING" | string;

type ElectricityBillDto = {
  id: number;
  semesterId: number;
  semesterCode: string;

  roomId: number;
  roomNumber: string;

  billingYear: number;
  billingMonth: number;

  previousIndexKwh: number | null;
  currentIndexKwh: number | null;

  unitPrice: number;
  amount: number;

  status: ElectricityBillStatus;

  paymentExpiresAt?: string | null;
  paidAt?: string | null;
  paymentMethod?: "CASH" | "VNPAY" | string | null;

  studentFullName?: string | null;
  collectedByStaffFullName?: string | null;

  createdAt?: string;
  updatedAt?: string;
};

type FilterValues = {
  semesterId?: number;
  year?: number;
  month?: number;
  status?: "ALL" | ElectricityBillStatus;
  keyword?: string;
};

/** ===== UI helpers ===== */
const statusTag = (s: ElectricityBillStatus) => {
  const val = String(s).toUpperCase();
  if (val === "UNPAID") return <Tag color="red">Chưa thanh toán</Tag>;
  if (val === "PAID") return <Tag color="green">Đã thanh toán</Tag>;
  if (val === "PENDING") return <Tag color="gold">Đang xử lý</Tag>;
  return <Tag>{val}</Tag>;
};

const paymentMethodTag = (m?: string | null) => {
  const val = (m ?? "").toUpperCase();
  if (!val) return <Typography.Text type="secondary">—</Typography.Text>;
  if (val === "CASH") return <Tag color="green">Tiền mặt</Tag>;
  if (val === "VNPAY") return <Tag color="blue">VNPay</Tag>;
  return <Tag>{val}</Tag>;
};

const fmtMoney = (v?: number | null) =>
  (v ?? 0).toLocaleString("vi-VN") + " VND";

const fmtDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  const d = dayjs(iso);
  return d.isValid() ? d.format("YYYY-MM-DD HH:mm") : "—";
};

/** ===== API ===== */
async function getAllSemestersStaff() {
  // bạn dùng: http://localhost:8080/api/semesters
  const res = await apiClient.get<ApiResponse<SemesterDto[]>>("/semesters");
  return res.data;
}

async function getStaffElectricityBills(params: {
  semesterId: number;
  year: number;
  month: number;
}) {
  const { semesterId, year, month } = params;
  const res = await apiClient.get<ApiResponse<ElectricityBillDto[]>>(
    `/staff/electricity-bills?semesterId=${semesterId}&year=${year}&month=${month}`
  );
  return res.data;
}
type CashCollectValues = {
  receivedAmount: number;
  collectedAt: Dayjs;
  note?: string;
};

export default function StaffElectricityBillsPage() {
  const { message } = App.useApp();
  const [form] = Form.useForm<FilterValues>();

  const [semesters, setSemesters] = useState<SemesterDto[]>([]);
  const [loadingSemesters, setLoadingSemesters] = useState(false);

  const [bills, setBills] = useState<ElectricityBillDto[]>([]);
  const [loadingBills, setLoadingBills] = useState(false);
  const [openCollect, setOpenCollect] = useState(false);
  const [selectedBill, setSelectedBill] = useState<ElectricityBillDto | null>(
    null
  );
  const [collectForm] = Form.useForm<CashCollectValues>();
  const [savingCollect, setSavingCollect] = useState(false);

  // chống spam call khi user đang gõ/chỉnh
  const debounceRef = useRef<number | null>(null);
  // chống race condition: chỉ nhận response mới nhất
  const reqSeqRef = useRef(0);

  // init default year/month/status
  useEffect(() => {
    form.setFieldsValue({
      status: "UNPAID",
      year: dayjs().year(),
      month: dayjs().month() + 1,
    });
  }, [form]);

  // load semesters + auto select current
  useEffect(() => {
    const run = async () => {
      try {
        setLoadingSemesters(true);
        const res = await getAllSemestersStaff();
        if (!res.success) {
          message.error(res.message || "Không lấy được danh sách học kỳ");
          return;
        }
        setSemesters(res.data ?? []);

        const current = (res.data ?? []).find((s) => s.current);
        const pick = current?.id ?? res.data?.[0]?.id ?? undefined;
        if (pick) form.setFieldValue("semesterId", pick);
      } catch (err: any) {
        message.error(
          err?.response?.data?.message || err?.message || "Lỗi tải học kỳ"
        );
      } finally {
        setLoadingSemesters(false);
      }
    };
    run();
  }, [form, message]);

  const semesterOptions = useMemo(
    () => semesters.map((s) => ({ value: s.id, label: s.code })),
    [semesters]
  );

  // watch toàn bộ form để lọc client-side
  const filters = Form.useWatch([], form);

  // auto fetch bills khi đủ 3 field
  useEffect(() => {
    const v = form.getFieldsValue();
    const semesterId = v.semesterId;
    const year = v.year;
    const month = v.month;

    // nếu chưa đủ điều kiện thì clear list (cho rõ ràng)
    if (!semesterId || !year || !month) {
      setBills([]);
      return;
    }

    // debounce 300ms (tránh gọi liên tục khi user bấm tăng/giảm)
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    debounceRef.current = window.setTimeout(async () => {
      const mySeq = ++reqSeqRef.current;

      try {
        setLoadingBills(true);
        const res = await getStaffElectricityBills({ semesterId, year, month });

        // nếu có request mới hơn rồi -> bỏ response cũ
        if (mySeq !== reqSeqRef.current) return;

        if (!res.success) {
          message.error(res.message || "Lấy danh sách hóa đơn thất bại");
          setBills([]);
          return;
        }

        setBills(res.data ?? []);
        // không toast success mỗi lần auto-load (spam),
        // nếu bạn muốn thì bật lại dòng dưới
        // message.success(res.message || "Đã tải danh sách hóa đơn");
      } catch (err: any) {
        if (mySeq !== reqSeqRef.current) return;
        message.error(
          err?.response?.data?.message || err?.message || "Lỗi tải hóa đơn"
        );
        setBills([]);
      } finally {
        if (mySeq === reqSeqRef.current) setLoadingBills(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [form, message, filters?.semesterId, filters?.year, filters?.month]);
  const openCollectModal = (bill: ElectricityBillDto) => {
    setSelectedBill(bill);
    collectForm.setFieldsValue({
      receivedAmount: bill.amount,
      collectedAt: dayjs(),
      note: "",
    });
    setOpenCollect(true);
  };
  async function collectElectricityBillCash(params: {
    billId: number;
    receivedAmount: number;
    collectedAt: string; // ISO
    note?: string;
  }) {
    const { billId, ...body } = params;

    const res = await apiClient.post<ApiResponse<unknown>>(
      `/staff/electricity-bills/${billId}/collect-cash`,
      body
    );
    return res.data;
  }
  const reloadBills = async () => {
    const v = form.getFieldsValue();
    if (!v.semesterId || !v.year || !v.month) return;

    const mySeq = ++reqSeqRef.current;
    try {
      setLoadingBills(true);
      const res = await getStaffElectricityBills({
        semesterId: v.semesterId,
        year: v.year,
        month: v.month,
      });
      if (mySeq !== reqSeqRef.current) return;
      if (!res.success) {
        message.error(res.message || "Lấy danh sách hóa đơn thất bại");
        setBills([]);
        return;
      }
      setBills(res.data ?? []);
    } catch (err: any) {
      if (mySeq !== reqSeqRef.current) return;
      message.error(
        err?.response?.data?.message || err?.message || "Lỗi tải hóa đơn"
      );
      setBills([]);
    } finally {
      if (mySeq === reqSeqRef.current) setLoadingBills(false);
    }
  };

  const onConfirmCollect = async () => {
    try {
      const values = await collectForm.validateFields();
      if (!selectedBill) return;

      setSavingCollect(true);

      const res = await collectElectricityBillCash({
        billId: selectedBill.id,
        receivedAmount: values.receivedAmount,
        collectedAt: values.collectedAt.toISOString(),
        note: values.note?.trim() || undefined,
      });

      if (!res.success) {
        message.error(res.message || "Thu tiền mặt thất bại");
        return;
      }

      message.success(res.message || "Đã xác nhận thu tiền mặt");
      setOpenCollect(false);
      setSelectedBill(null);
      collectForm.resetFields();

      await reloadBills(); // đảm bảo data mới nhất
    } catch {
      // ignore validate errors
    } finally {
      setSavingCollect(false);
    }
  };

  const filteredBills = useMemo(() => {
    const f = (filters ?? {}) as FilterValues;
    const kw = (f.keyword ?? "").trim().toLowerCase();

    return bills.filter((b) => {
      if (f.status && f.status !== "ALL" && b.status !== f.status) return false;
      if (kw) {
        const hit =
          String(b.id).includes(kw) ||
          (b.roomNumber ?? "").toLowerCase().includes(kw) ||
          String(b.roomId).includes(kw) ||
          (b.studentFullName ?? "").toLowerCase().includes(kw);
        if (!hit) return false;
      }
      return true;
    });
  }, [bills, filters]);

  const columns: ColumnsType<ElectricityBillDto> = [
    {
      title: "Phòng",
      dataIndex: "roomNumber",
      key: "roomNumber",
      width: 100,
      render: (v) => <Typography.Text strong>{v}</Typography.Text>,
    },
    {
      title: "Kỳ / Tháng",
      key: "time",
      width: 160,
      render: (_, b) => (
        <Typography.Text>
          {b.semesterCode} • {b.billingMonth}/{b.billingYear}
        </Typography.Text>
      ),
    },
    {
      title: "Chỉ số",
      key: "idx",
      width: 180,
      render: (_, b) => {
        const prev = b.previousIndexKwh;
        const cur = b.currentIndexKwh;
        if (prev == null || cur == null)
          return <Typography.Text type="secondary">—</Typography.Text>;
        const consumption = cur - prev;
        return (
          <Typography.Text>
            {prev} → {cur} ({consumption.toFixed(3)} kWh)
          </Typography.Text>
        );
      },
    },
    {
      title: "Đơn giá",
      dataIndex: "unitPrice",
      key: "unitPrice",
      width: 140,
      render: (v) => (
        <Typography.Text>
          {(v ?? 0).toLocaleString("vi-VN")} đ/kWh
        </Typography.Text>
      ),
    },
    {
      title: "Số tiền",
      dataIndex: "amount",
      key: "amount",
      width: 150,
      render: (v) => <Typography.Text>{fmtMoney(v)}</Typography.Text>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 150,
      render: (s) => statusTag(s),
    },
    {
      title: "Hành động",
      key: "action",
      fixed: "right",
      width: 140,
      render: (_, b) => (
        <Button
          type="primary"
          disabled={String(b.status).toUpperCase() !== "UNPAID"}
          onClick={() => openCollectModal(b)}
        >
          Thu tiền mặt
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 16 }}>
      <Row gutter={[16, 16]}>
        {/* FILTER */}
        <Col xs={24} lg={8}>
          <Card
            style={{
              borderRadius: 16,
              boxShadow: "0 18px 50px rgba(15, 23, 42, 0.06)",
            }}
            styles={{ body: { padding: 18 } }}
          >
            <Space direction="vertical" size={12} style={{ width: "100%" }}>
              <div>
                <Typography.Title level={4} style={{ margin: 0 }}>
                  Tra cứu hóa đơn điện
                </Typography.Title>
                <Typography.Text type="secondary">
                  Tự động tải khi chọn đủ học kỳ + tháng/năm.
                </Typography.Text>
              </div>

              <Divider style={{ margin: "8px 0" }} />

              <Form form={form} layout="vertical" requiredMark={false}>
                <Form.Item label="Học kỳ" name="semesterId">
                  <Select
                    placeholder="Chọn học kỳ"
                    options={semesterOptions}
                    loading={loadingSemesters}
                    allowClear
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>

                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item label="Năm" name="year">
                      <InputNumber
                        style={{ width: "100%" }}
                        min={2000}
                        max={2100}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Tháng" name="month">
                      <InputNumber style={{ width: "100%" }} min={1} max={12} />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item label="Trạng thái" name="status">
                  <Select
                    options={[
                      { value: "UNPAID", label: "Chưa thanh toán" },
                      { value: "PAID", label: "Đã thanh toán" },
                    ]}
                  />
                </Form.Item>

                <Form.Item label="Tìm kiếm" name="keyword">
                  <Input placeholder="Phòng" allowClear />
                </Form.Item>
              </Form>
            </Space>
          </Card>
        </Col>

        {/* TABLE */}
        <Col xs={24} lg={16}>
          <Card
            style={{
              borderRadius: 16,
              boxShadow: "0 18px 50px rgba(15, 23, 42, 0.06)",
            }}
            styles={{ body: { padding: 18 } }}
          >
            <Space direction="vertical" size={12} style={{ width: "100%" }}>
              <div>
                <Typography.Title level={5} style={{ margin: 0 }}>
                  Danh sách hóa đơn
                </Typography.Title>
                <Typography.Text type="secondary">
                  Tổng: <b>{filteredBills.length}</b> hóa đơn
                </Typography.Text>
              </div>

              <Table<ElectricityBillDto>
                rowKey="id"
                columns={columns}
                dataSource={filteredBills}
                loading={loadingBills}
                pagination={{ pageSize: 8, showSizeChanger: true }}
                locale={{
                  emptyText: loadingBills
                    ? "Đang tải..."
                    : "Chưa có dữ liệu (hãy chọn đủ học kỳ + tháng/năm).",
                }}
                scroll={{ x: 1200 }}
              />
              <Modal
                open={openCollect}
                title="Xác nhận thu tiền mặt"
                onCancel={() => {
                  setOpenCollect(false);
                  setSelectedBill(null);
                }}
                onOk={onConfirmCollect}
                okText="Xác nhận thu"
                confirmLoading={savingCollect}
                destroyOnClose
              >
                {selectedBill && (
                  <Space
                    direction="vertical"
                    size={10}
                    style={{ width: "100%" }}
                  >
                    <Card
                      size="small"
                      style={{ borderRadius: 12 }}
                      styles={{ body: { padding: 12 } }}
                    >
                      <Space
                        direction="vertical"
                        size={4}
                        style={{ width: "100%" }}
                      >
                        <Typography.Text>
                          Phòng: <b>{selectedBill.roomNumber}</b> • BillId:{" "}
                          <b>{selectedBill.id}</b>
                        </Typography.Text>
                        <Typography.Text>
                          Kỳ: <b>{selectedBill.semesterCode}</b> • Tháng:{" "}
                          <b>
                            {selectedBill.billingMonth}/
                            {selectedBill.billingYear}
                          </b>
                        </Typography.Text>
                        <Typography.Text>
                          Số tiền phải thu:{" "}
                          <b>{fmtMoney(selectedBill.amount)}</b>
                        </Typography.Text>
                      </Space>
                    </Card>

                    <Form
                      form={collectForm}
                      layout="vertical"
                      requiredMark={false}
                    >
                      <Form.Item
                        label="Số tiền nhận"
                        name="receivedAmount"
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng nhập số tiền nhận!",
                          },
                          {
                            type: "number",
                            min: 1,
                            message: "Số tiền phải > 0",
                          },
                        ]}
                      >
                        <InputNumber
                          style={{ width: "100%" }}
                          min={1}
                          step={1000}
                          addonAfter="VND"
                          disabled
                        />
                      </Form.Item>

                      <Form.Item
                        label="Thời gian thu"
                        name="collectedAt"
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng chọn thời gian thu!",
                          },
                        ]}
                      >
                        <DatePicker
                          showTime
                          style={{ width: "100%" }}
                          format="YYYY-MM-DD HH:mm"
                        />
                      </Form.Item>

                      <Form.Item label="Ghi chú" name="note">
                        <Input.TextArea
                          rows={3}
                          placeholder="Ví dụ: Thu tại quầy..."
                        />
                      </Form.Item>
                    </Form>
                  </Space>
                )}
              </Modal>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
