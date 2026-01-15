import { useEffect, useMemo, useState } from "react";
import {
  App,
  Button,
  Card,
  Form,
  InputNumber,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import apiClient from "@/services/api/axiosService";
import dayjs from "dayjs";

const { Text } = Typography;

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

type ElectricityBillRoomDto = {
  roomId: number;
  roomNumber: string;
  roomTypeId: number;
  roomTypeName: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  previousIndexKwh: number | null;
};

type RoomsForBillingDto = {
  suggestedUnitPrice: number | null;
  rooms: ElectricityBillRoomDto[];
};

type EditableRow = ElectricityBillRoomDto & {
  previousIndexKwhInput: number | null; // editable
  newIndexKwh: number | null; // editable
};

type FormValues = {
  semesterId?: number;
  year?: number;
  month?: number; // 1..12
};

/** =======================
 * Helpers
 * ======================= */
function genderTag(g: ElectricityBillRoomDto["gender"]) {
  if (g === "MALE") return <Tag color="blue">Nam</Tag>;
  if (g === "FEMALE") return <Tag color="magenta">Nữ</Tag>;
  return <Tag>Khác</Tag>;
}

function calcConsumption(oldVal: number | null, newVal: number | null) {
  if (oldVal == null || newVal == null) return null;
  const diff = newVal - oldVal;
  return diff >= 0 ? diff : null;
}

function calcAmount(consumption: number | null, unitPrice: number) {
  if (consumption == null) return null;
  return consumption * unitPrice;
}

function formatMoney(v: number) {
  return `${v.toLocaleString("vi-VN")} đ`;
}

/** =======================
 * APIs
 * ======================= */
async function getActiveSemesters() {
  const res = await apiClient.get<ApiResponse<SemesterDto[]>>(
    "/semesters/active"
  );
  return res.data;
}

async function getRoomsForElectricityBilling(params: {
  semesterId: number;
  year: number;
  month: number;
}) {
  const res = await apiClient.get<ApiResponse<RoomsForBillingDto>>(
    "/staff/electricity-bills/rooms",
    { params }
  );
  return res.data;
}

/** =======================
 * Page
 * ======================= */
export default function ElectricityBillCreatePage() {
  const [form] = Form.useForm<FormValues>();

  const { message } = App.useApp();
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [semesters, setSemesters] = useState<SemesterDto[]>([]);
  const [suggestedUnitPrice, setSuggestedUnitPrice] = useState<number | null>(
    null
  );
  const [creating, setCreating] = useState<boolean>(false);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [rows, setRows] = useState<EditableRow[]>([]);

  useEffect(() => {
    (async () => {
      try {
        setLoadingSemesters(true);
        const res = await getActiveSemesters();
        if (!res.success) {
          message.error(res.message || "Không tải được danh sách học kỳ");
          return;
        }
        const data = res.data || [];
        setSemesters(data);

        const current = data.find((s) => s.current) ?? data[0];
        if (current) {
          const now = new Date();
          form.setFieldsValue({
            semesterId: current.id,
            year: now.getFullYear(),
            month: now.getMonth() + 1,
          });
        }
      } catch (err: any) {
        message.error(
          err?.response?.data?.message || err?.message || "Lỗi tải học kỳ"
        );
      } finally {
        setLoadingSemesters(false);
      }
    })();
  }, [form]);

  const semesterOptions = useMemo(
    () =>
      semesters.map((s) => ({
        label: `${s.code}`,
        value: s.id,
      })),
    [semesters]
  );

  const updateRow = (roomId: number, patch: Partial<EditableRow>) => {
    setRows((prev) =>
      prev.map((r) => (r.roomId === roomId ? { ...r, ...patch } : r))
    );
  };

  const onLoadRooms = async () => {
    const values = await form.validateFields().catch(() => null);
    if (!values) return;

    const { semesterId, year, month } = values;
    if (!semesterId || !year || !month) return;

    try {
      setLoadingRooms(true);
      const res = await getRoomsForElectricityBilling({
        semesterId,
        year,
        month,
      });

      if (!res.success) {
        message.error(res.message || "Tải danh sách phòng thất bại");
        return;
      }

      const suggested = res.data?.suggestedUnitPrice ?? null;
      setSuggestedUnitPrice(suggested);

      // set default unit price: suggested nếu có, không thì giữ unitPrice hiện tại
      if (suggested != null) setUnitPrice(suggested);

      const rooms = res.data?.rooms ?? [];
      setRows(
        rooms.map((r) => ({
          ...r,
          previousIndexKwhInput: r.previousIndexKwh ?? null,
          newIndexKwh: null,
        }))
      );

      message.success(res.message || "Tải danh sách phòng thành công");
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
  const resetAll = () => {
    // reset form chọn kỳ/năm/tháng + các input khác trong form
    form.resetFields();

    // nếu bạn đang set default year/month lúc mount thì set lại luôn:
    form.setFieldsValue({
      year: dayjs().year(),
      month: dayjs().month() + 1,
      // semesterId: ... (nếu bạn muốn tự chọn kỳ current lại thì set ở đây)
    });

    // reset đơn giá
    setUnitPrice(0); // hoặc null nếu state của bạn cho phép

    // reset table rows
    setRows([]);

    // nếu bạn có các state khác như total/selected...
    // setSelectedRowKeys([]);
  };
  async function createElectricityBills(payload: any) {
    // ✅ đây là chỗ "gửi data lên backend"
    const res = await apiClient.post<ApiResponse<unknown>>(
      "/staff/electricity-bills",
      payload
    );
    return res.data;
  }
  const onCreateBills = async () => {
    // 1. Validate form (semester / year / month)
    const values = await form.validateFields().catch(() => null);
    if (!values) return;

    const { semesterId, year, month } = values;

    if (!semesterId || !year || !month) {
      message.warning("Vui lòng chọn học kỳ, năm và tháng.");
      return;
    }

    // 2. Validate đơn giá
    if (!unitPrice || unitPrice <= 0) {
      message.warning("Đơn giá điện phải lớn hơn 0.");
      return;
    }

    // 3. Gom dữ liệu từ bảng
    const items = rows
      .map((r) => ({
        roomId: r.roomId,
        previousIndexKwh: r.previousIndexKwhInput,
        currentIndexKwh: r.newIndexKwh,
      }))
      .filter(
        (x) =>
          x.roomId &&
          x.previousIndexKwh != null &&
          x.currentIndexKwh != null &&
          x.currentIndexKwh >= x.previousIndexKwh
      );

    if (items.length === 0) {
      message.warning("Chưa có phòng nào nhập chỉ số điện hợp lệ.");
      return;
    }

    // 4. Gửi lên backend
    try {
      setCreating(true);

      const res = await createElectricityBills({
        semesterId,
        year,
        month,
        unitPrice,
        bills: items,
      });

      if (!res.success) {
        message.error(res.message || "Tạo hóa đơn thất bại");
        return;
      }

      message.success(res.message || "Tạo hóa đơn thành công");

      // 5. RESET SAU KHI TẠO THÀNH CÔNG
      form.resetFields();
      setUnitPrice(0);
      setRows([]);
    } catch (err: any) {
      message.error(
        err?.response?.data?.message || err?.message || "Lỗi tạo hóa đơn"
      );
    } finally {
      setCreating(false);
    }
  };

  const { totalConsumption, totalAmount, invalidCount, filledCount } =
    useMemo(() => {
      let totalC = 0;
      let totalA = 0;
      let invalid = 0;
      let filled = 0;

      for (const r of rows) {
        const c = calcConsumption(r.previousIndexKwhInput, r.newIndexKwh);
        const hasBoth =
          r.previousIndexKwhInput != null && r.newIndexKwh != null;
        if (hasBoth) filled += 1;

        if (hasBoth && c == null) invalid += 1;

        if (c != null) {
          totalC += c;
          const a = calcAmount(c, unitPrice);
          if (a != null) totalA += a;
        }
      }

      return {
        totalConsumption: totalC,
        totalAmount: totalA,
        invalidCount: invalid,
        filledCount: filled,
      };
    }, [rows, unitPrice]);

  const columns: ColumnsType<EditableRow> = [
    {
      title: "Phòng",
      dataIndex: "roomNumber",
      key: "roomNumber",
      width: 110,
      fixed: "left",
    },
    {
      title: "Loại phòng",
      dataIndex: "roomTypeName",
      key: "roomTypeName",
      width: 160,
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      width: 110,
      render: (g) => genderTag(g),
    },

    {
      title: "Chỉ số cũ (kWh)",
      dataIndex: "previousIndexKwhInput",
      key: "previousIndexKwhInput",
      width: 170,
      render: (_: any, row) => (
        <InputNumber
          min={0}
          style={{ width: "100%" }}
          value={row.previousIndexKwhInput ?? undefined}
          placeholder={
            row.previousIndexKwh == null ? "Chưa có (nhập tay)" : undefined
          }
          onChange={(v) =>
            updateRow(row.roomId, {
              previousIndexKwhInput: v == null ? null : Number(v),
            })
          }
        />
      ),
    },

    {
      title: "Chỉ số mới (kWh)",
      dataIndex: "newIndexKwh",
      key: "newIndexKwh",
      width: 170,
      render: (_: any, row) => {
        const oldVal = row.previousIndexKwhInput;
        const isError =
          oldVal != null && row.newIndexKwh != null && row.newIndexKwh < oldVal;

        return (
          <InputNumber
            min={0}
            style={{ width: "100%" }}
            value={row.newIndexKwh ?? undefined}
            status={isError ? "error" : undefined}
            placeholder="Nhập chỉ số mới"
            onChange={(v) =>
              updateRow(row.roomId, {
                newIndexKwh: v == null ? null : Number(v),
              })
            }
          />
        );
      },
    },

    {
      title: "Tổng tiêu thụ (kWh)",
      key: "consumption",
      width: 170,
      render: (_: any, row) => {
        const oldVal = row.previousIndexKwhInput;
        const newVal = row.newIndexKwh;

        const c = calcConsumption(oldVal, newVal);

        if (oldVal != null && newVal != null && newVal < oldVal) {
          return <Tag color="red">Mới &lt; Cũ</Tag>;
        }
        if (c == null) return <Tag>—</Tag>;
        return <Tag color="blue">{c}</Tag>;
      },
    },

    {
      title: "Tổng tiền (VND)",
      key: "amount",
      width: 180,
      render: (_: any, row) => {
        const c = calcConsumption(row.previousIndexKwhInput, row.newIndexKwh);
        const amount = calcAmount(c, unitPrice);
        if (amount == null) return <Tag>—</Tag>;
        return <Tag color="green">{formatMoney(amount)}</Tag>;
      },
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Card title="Tạo hóa đơn tiền điện">
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Form form={form} layout="inline">
            <Form.Item
              label="Học kỳ"
              name="semesterId"
              rules={[{ required: true, message: "Chọn học kỳ" }]}
            >
              <Select
                style={{ width: 240 }}
                placeholder="Chọn học kỳ"
                loading={loadingSemesters}
                options={semesterOptions}
                allowClear
              />
            </Form.Item>

            <Form.Item
              label="Năm"
              name="year"
              rules={[{ required: true, message: "Nhập năm" }]}
            >
              <InputNumber min={2000} max={2100} style={{ width: 120 }} />
            </Form.Item>

            <Form.Item
              label="Tháng"
              name="month"
              rules={[{ required: true, message: "Chọn tháng" }]}
            >
              <Select
                style={{ width: 140 }}
                options={Array.from({ length: 12 }).map((_, i) => ({
                  label: `Tháng ${i + 1}`,
                  value: i + 1,
                }))}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                onClick={onLoadRooms}
                loading={loadingRooms}
              >
                Tải danh sách phòng
              </Button>
            </Form.Item>
          </Form>

          <Space wrap>
            <Text>Đơn giá (đ/kWh):</Text>
            <InputNumber
              min={0}
              value={unitPrice}
              onChange={(v) => setUnitPrice(Number(v || 0))}
            />
          </Space>
        </Space>
      </Card>

      <Card title={`Danh sách phòng (${rows.length})`}>
        <Table<EditableRow>
          rowKey="roomId"
          loading={loadingRooms}
          columns={columns}
          dataSource={rows}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1100 }}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                {/* gộp mấy cột đầu cho đẹp (phải khớp số lượng cột) */}
                <Table.Summary.Cell index={0} colSpan={5}>
                  <Text strong>Tổng cộng</Text>
                  {invalidCount > 0 ? (
                    <Tag color="red" style={{ marginLeft: 8 }}>
                      Có {invalidCount} dòng không hợp lệ (mới &lt; cũ)
                    </Tag>
                  ) : null}
                </Table.Summary.Cell>

                <Table.Summary.Cell index={5}>
                  <Tag color="geekblue">{totalConsumption} kWh</Tag>
                </Table.Summary.Cell>

                <Table.Summary.Cell index={6}>
                  <Tag color="green">{formatMoney(totalAmount)}</Tag>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
        <div
          style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}
        >
          <Button
            type="primary"
            disabled={rows.length === 0}
            onClick={onCreateBills}
            loading={creating}
          >
            Tạo hóa đơn
          </Button>
        </div>
      </Card>
    </Space>
  );
}
