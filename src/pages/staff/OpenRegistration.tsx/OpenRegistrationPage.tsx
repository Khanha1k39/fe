import { useEffect, useMemo } from "react";
import {
  App,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Table,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";

type Gender = "MALE" | "FEMALE";

export type RoomDTO = {
  id: number;
  roomNumber: string;
  gender: Gender | null;
  available: number | null;
  roomTypeId: number | null;
  roomTypeName: string | null;
  roomTypeCapacity: number | null;
  pricePerMonth: number | null;
  semesterId: number | null;
  createdAt: string;
  updatedAt: string;
};

export type RoomTypeDTO = {
  id: number;
  name: string;
  capacity: number;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type OpenRegistrationPayload = {
  semesterInfo: {
    code: string;
    name: string;
    regStartAt: string; // ISO datetime
    stayStartDate: string; // YYYY-MM-DD
    stayEndDate: string; // YYYY-MM-DD
  };
  typePrices: { roomTypeId: number; pricePerMonth: number }[];
  roomConfigs: {
    roomId: number;
    roomTypeId: number;
    gender: Gender;
    capacity: number;
    available: number;
  }[];
};

type Props = {
  rooms: RoomDTO[];
  roomTypes: RoomTypeDTO[];
  onSubmit: (payload: OpenRegistrationPayload) => Promise<void>;
};

export default function StaffOpenRegistrationPage({
  rooms,
  roomTypes,
  onSubmit,
}: Props) {
  const { message } = App.useApp();

  const [form] = Form.useForm();

  const roomTypeMap = useMemo(() => {
    const m = new Map<number, RoomTypeDTO>();
    roomTypes.forEach((rt) => m.set(rt.id, rt));
    return m;
  }, [roomTypes]);

  const roomTypeOptions = useMemo(
    () =>
      roomTypes.map((rt) => ({
        value: rt.id,
        label: rt.name,
      })),
    [roomTypes]
  );

  const genderOptions = [
    { value: "MALE", label: "Nam" },
    { value: "FEMALE", label: "Nữ" },
  ];

  useEffect(() => {
    if (!rooms.length || !roomTypes.length) return;

    form.setFieldsValue({
      semester: {
        code: "20261",
        name: "Học kỳ 1 năm 2026",
        regStartAt: dayjs(),
        stayStartDate: dayjs(),
        stayEndDate: dayjs().add(4, "month"),
      },

      // ✅ IMPORTANT: dùng key STRING để Form lưu object (không tạo sparse array 0..99 null)
      typePrices: Object.fromEntries(
        roomTypes.map((rt) => [String(rt.id), { pricePerMonth: 500000 }])
      ),

      roomConfigs: rooms.map((r) => ({
        roomId: r.id,
        roomTypeId: 1,
        gender: "MALE" as Gender,
        capacity: null,
        available: null,
      })),
    });
  }, [rooms, roomTypes, form]);

  // ===== Helpers =====
  const setRoomTypeForRow = (rowIndex: number, roomTypeId: number | null) => {
    console.log(rowIndex, roomTypeId);
    const rt = roomTypeId ? roomTypeMap.get(roomTypeId) : undefined;

    form.setFieldValue(["roomConfigs", rowIndex, "roomTypeId"], roomTypeId);
    form.setFieldValue(
      ["roomConfigs", rowIndex, "capacity"],
      rt?.capacity ?? null
    );
    form.setFieldValue(
      ["roomConfigs", rowIndex, "available"],
      rt?.capacity ?? null
    );
  };

  // ===== typePrices TABLE =====
  const typePriceColumns: ColumnsType<RoomTypeDTO> = [
    {
      title: "Loại phòng",
      dataIndex: "name",
      render: (_: any, rt) => (
        <Space>
          <span style={{ fontWeight: 600 }}>{rt.name}</span>
          <Tag>{rt.capacity} chỗ</Tag>
        </Space>
      ),
    },
    {
      title: "Giá / tháng",
      render: (_: any, rt) => (
        <Form.Item
          // ✅ key STRING => không tạo mảng null từ 0..99 khi id bắt đầu từ 100
          name={["typePrices", String(rt.id), "pricePerMonth"]}
          rules={[{ required: true, message: "Nhập giá/tháng" }]}
          style={{ margin: 0 }}
        >
          <InputNumber min={0} step={10000} style={{ width: "100%" }} />
        </Form.Item>
      ),
    },
  ];

  // ===== rooms TABLE =====
  const roomColumns: ColumnsType<RoomDTO> = [
    {
      title: "Phòng",
      dataIndex: "roomNumber",
      render: (roomNumber: string) => (
        <span style={{ fontWeight: 600 }}>{roomNumber}</span>
      ),
    },
    {
      title: "Loại phòng",
      width: 260,
      render: (_: any, __: RoomDTO, idx: number) => (
        <Form.Item
          name={["roomConfigs", idx, "roomTypeId"]}
          rules={[{ required: true, message: "Chọn loại phòng" }]}
          style={{ margin: 0 }}
        >
          <Select
            options={roomTypeOptions}
            placeholder="Chọn loại"
            allowClear
            onChange={(val) => setRoomTypeForRow(idx, val ?? null)}
          />
        </Form.Item>
      ),
    },
    {
      title: "Giới tính",
      width: 160,
      render: (_: any, __: RoomDTO, idx: number) => (
        <Form.Item name={["roomConfigs", idx, "gender"]} style={{ margin: 0 }}>
          <Select options={genderOptions} />
        </Form.Item>
      ),
    },
  ];

  // ===== SUBMIT =====
  const handleFinish = async (values: any) => {
    console.log(values);
    const { regStartAt, stayStartDate, stayEndDate } = values.semester;
    if (
      regStartAt.isAfter(stayStartDate) ||
      stayStartDate.isAfter(stayEndDate)
    ) {
      message.error(
        "Ngày đăng ký phải trước ngày bắt đầu ở và trước ngày kết thúc"
      );
      return;
    }
    const semesterInfo = {
      code: values.semester.code?.trim(),
      name: values.semester.name?.trim(),
      regStartAt: values.semester.regStartAt.format("YYYY-MM-DD"),
      stayStartDate: values.semester.stayStartDate.format("YYYY-MM-DD"),
      stayEndDate: values.semester.stayEndDate.format("YYYY-MM-DD"),
    };

    const typePricesObj = values.typePrices || {};
    const typePrices = Object.entries(typePricesObj).map(
      ([roomTypeId, v]: any) => ({
        roomTypeId: Number(roomTypeId),
        pricePerMonth: Number(v?.pricePerMonth),
      })
    );

    const roomConfigs = (values.roomConfigs ?? []).map((x: any, idx: any) => ({
      roomId: rooms[idx].id,
      roomTypeId: Number(x.roomTypeId),
      gender: x.gender as Gender,
    }));

    if (!semesterInfo.code) {
      message.error("Thiếu code ");
      return;
    }

    console.log("payload", { semesterInfo, typePrices, roomConfigs });

    await onSubmit({ semesterInfo, typePrices, roomConfigs }, message);
  };

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Card
        title="Thông tin học kỳ & đợt đăng ký"
        style={{ marginBottom: 16, justifyContent: "space-between" }}
      >
        <Space size={16} wrap style={{ width: "100%" }}>
          <Form.Item
            label="Mã kỳ (code)"
            name={["semester", "code"]}
            rules={[{ required: true, message: "Nhập mã kỳ" }]}
          >
            <Input placeholder="VD: 2026_1" style={{ width: 220 }} />
          </Form.Item>

          <Form.Item
            label="Reg start at"
            name={["semester", "regStartAt"]}
            rules={[{ required: true, message: "Chọn thời điểm mở đăng ký" }]}
          >
            <DatePicker style={{ width: 240 }} />
          </Form.Item>

          <Form.Item
            label="Stay start date"
            name={["semester", "stayStartDate"]}
            rules={[{ required: true, message: "Chọn ngày bắt đầu ở" }]}
          >
            <DatePicker style={{ width: 200 }} />
          </Form.Item>

          <Form.Item
            label="Stay end date"
            name={["semester", "stayEndDate"]}
            rules={[{ required: true, message: "Chọn ngày kết thúc ở" }]}
          >
            <DatePicker style={{ width: 200 }} />
          </Form.Item>
        </Space>
      </Card>

      <Card title="Giá theo loại phòng" style={{ marginBottom: 16 }}>
        <Table
          rowKey="id"
          pagination={false}
          dataSource={roomTypes}
          columns={typePriceColumns}
        />
      </Card>

      <Card title="Cấu hình phòng">
        <Table
          rowKey="id"
          dataSource={rooms}
          columns={roomColumns}
          pagination={{ pageSize: 12 }}
        />

        <div
          style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}
        >
          <Button type="primary" htmlType="submit">
            Tạo đợt đăng ký
          </Button>
        </div>
      </Card>
    </Form>
  );
}
