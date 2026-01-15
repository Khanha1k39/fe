import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  Tabs,
  Tag,
  Space,
  Typography,
  Button,
  message,
  Modal,
  Spin,
} from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";
import { useLocation } from "react-router-dom";

const { Text, Title } = Typography;

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode: string | null;
};

type InvoiceDto = {
  id: number;
  studentId: number;
  roomId: number;
  roomNumber: string;
  semesterId: number;
  semesterCode: string;
  totalMonths: number;
  amount: number;
  status: "UNPAID" | "PAID" | "EXPIRED" | string;
  paymentExpiresAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type PayInvoiceResponse = {
  paymentUrl: string;
  paymentCode: string;
  message: string;
  success: boolean;
};

type TabKey = "UNPAID" | "PAID" | "EXPIRED";

/** =======================
 * Helpers
 * ======================= */
function formatVnd(n: number) {
  return Number(n).toLocaleString("vi-VN") + " đ";
}

function formatCountdown(ms: number) {
  if (ms <= 0) return "00:00";
  const totalSec = Math.floor(ms / 1000);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function parseFocusInvoiceId(search: string) {
  const params = new URLSearchParams(search);
  const focus = params.get("focus");
  if (!focus) return null;
  const n = Number(focus);
  return Number.isFinite(n) ? n : null;
}

/**
 * Backend source of truth: inv.status.
 * Nhưng với UNPAID, nếu quá paymentExpiresAt => hiển thị như EXPIRED (UI classification).
 */
function getDisplayStatus(inv: InvoiceDto, nowMs: number): TabKey {
  if (inv.status === "PAID") return "PAID";
  if (inv.status === "EXPIRED") return "EXPIRED";

  if (inv.status === "UNPAID") {
    if (!inv.paymentExpiresAt) return "UNPAID";
    const left = new Date(inv.paymentExpiresAt).getTime() - nowMs;
    return left <= 0 ? "EXPIRED" : "UNPAID";
  }

  // fallback
  return "UNPAID";
}

function getBackendErrorMessage(err: any) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Có lỗi xảy ra"
  );
}

/** =======================
 * Page
 * ======================= */
export default function StudentRoomFeePage() {
  const location = useLocation();
  const focusId = useMemo(
    () => parseFocusInvoiceId(location.search),
    [location.search]
  );

  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("UNPAID");

  // tick for countdown
  const [nowMs, setNowMs] = useState(() => Date.now());

  // scroll refs
  const rowRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // pay modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDto | null>(
    null
  );
  const [payingId, setPayingId] = useState<number | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get<ApiResponse<InvoiceDto[]>>(
        "/student/invoices"
      );

      if (!res.data?.success) {
        message.error(res.data?.message || "Không lấy được danh sách hóa đơn");
        return;
      }

      const list = res.data.data || [];
      // sort: mới nhất lên đầu
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setInvoices(list);

      // auto tab by focus invoice
      if (focusId != null) {
        const found = list.find((x) => x.id === focusId);
        if (found) setActiveTab(getDisplayStatus(found, Date.now()));
      }
    } catch (err: any) {
      message.error(getBackendErrorMessage(err) || "Lỗi tải hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // scroll to focus after render
  useEffect(() => {
    if (focusId == null) return;
    const el = rowRefs.current[focusId];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusId, activeTab, invoices]);

  const grouped = useMemo(() => {
    const g: Record<TabKey, InvoiceDto[]> = {
      UNPAID: [],
      PAID: [],
      EXPIRED: [],
    };
    for (const inv of invoices) {
      const k = getDisplayStatus(inv, nowMs);
      g[k].push(inv);
    }
    return g;
  }, [invoices, nowMs]);

  const openPayConfirm = (inv: InvoiceDto) => {
    setSelectedInvoice(inv);
    setPayModalOpen(true);
  };

  const closePayConfirm = () => {
    setPayModalOpen(false);
    setSelectedInvoice(null);
  };

  const onConfirmPayVnpay = async () => {
    if (!selectedInvoice) return;

    const inv = selectedInvoice;

    // UI guard
    const displayStatus = getDisplayStatus(inv, nowMs);
    const leftMs = inv.paymentExpiresAt
      ? new Date(inv.paymentExpiresAt).getTime() - nowMs
      : null;

    if (displayStatus !== "UNPAID") {
      message.warning("Hóa đơn không còn ở trạng thái chưa thanh toán.");
      closePayConfirm();
      return;
    }
    if (leftMs != null && leftMs <= 0) {
      message.error("Hóa đơn đã hết hạn thanh toán.");
      closePayConfirm();
      return;
    }

    try {
      setPayingId(inv.id);

      const res = await apiClient.post<ApiResponse<PayInvoiceResponse>>(
        `/student/invoices/${inv.id}/pay`
      );

      // response bạn đưa: root.success + data.success
      if (!res.data?.success) {
        message.error(res.data?.message || "Tạo URL thanh toán thất bại");
        return;
      }
      if (!res.data?.data?.success) {
        message.error(
          res.data?.data?.message ||
            res.data?.message ||
            "Tạo URL thanh toán thất bại"
        );
        return;
      }

      const url = res.data.data.paymentUrl;
      if (!url) {
        message.error("Không nhận được paymentUrl từ backend");
        return;
      }

      // Optional: show message backend
      if (res.data.data.message) message.success(res.data.data.message);

      // Close modal then redirect
      closePayConfirm();
      window.location.href = url;
    } catch (err: any) {
      message.error(getBackendErrorMessage(err) || "Thanh toán thất bại");
    } finally {
      setPayingId(null);
    }
  };

  const renderInvoiceCard = (inv: InvoiceDto) => {
    const displayStatus = getDisplayStatus(inv, nowMs);
    const isFocus = focusId != null && inv.id === focusId;

    const leftMs =
      inv.paymentExpiresAt != null
        ? new Date(inv.paymentExpiresAt).getTime() - nowMs
        : null;

    const isExpiredByTime = leftMs != null && leftMs <= 0;

    return (
      <div
        key={inv.id}
        ref={(node) => {
          rowRefs.current[inv.id] = node;
        }}
        style={{
          border: isFocus ? "2px solid #1677ff" : "1px solid #f0f0f0",
          borderRadius: 12,
          padding: 14,
          marginBottom: 12,
          background: "#fff",
        }}
      >
        <Space direction="vertical" size={8} style={{ width: "100%" }}>
          <Space
            wrap
            style={{ justifyContent: "space-between", width: "100%" }}
          >
            <Space wrap>
              <Text strong>Invoice #{inv.id}</Text>

              {displayStatus === "UNPAID" ? (
                <Tag color="orange">CHƯA THANH TOÁN</Tag>
              ) : null}
              {displayStatus === "PAID" ? (
                <Tag color="green">ĐÃ THANH TOÁN</Tag>
              ) : null}
              {displayStatus === "EXPIRED" ? (
                <Tag color="red">HẾT HẠN</Tag>
              ) : null}
            </Space>

            <Text type="secondary">
              {new Date(inv.createdAt).toLocaleString("vi-VN")}
            </Text>
          </Space>

          <Space wrap>
            <Text type="secondary">Kỳ:</Text>{" "}
            <Text strong>{inv.semesterCode}</Text>
            <Text type="secondary">Phòng:</Text>{" "}
            <Text strong>{inv.roomNumber}</Text>
            <Text type="secondary">Số tháng:</Text>{" "}
            <Text strong>{inv.totalMonths}</Text>
          </Space>

          <Space
            wrap
            style={{ justifyContent: "space-between", width: "100%" }}
          >
            <Space wrap>
              <Text type="secondary">Số tiền:</Text>
              <Text strong style={{ fontSize: 16 }}>
                {formatVnd(inv.amount)}
              </Text>
            </Space>

            {displayStatus === "UNPAID" && leftMs != null ? (
              <Tag color={leftMs <= 60_000 ? "red" : "blue"}>
                Còn lại: {formatCountdown(leftMs)}
              </Tag>
            ) : null}
          </Space>

          <Space wrap>
            <Button
              type="primary"
              onClick={() => openPayConfirm(inv)}
              loading={payingId === inv.id}
              disabled={displayStatus !== "UNPAID" || isExpiredByTime}
            >
              Thanh toán qua VNPAY
            </Button>
            {displayStatus === "UNPAID" && isExpiredByTime ? (
              <Tag color="red">Đã hết hạn thanh toán</Tag>
            ) : null}
          </Space>
        </Space>
      </div>
    );
  };

  const items = [
    {
      key: "UNPAID",
      label: `Chưa thanh toán (${grouped.UNPAID.length})`,
      children: grouped.UNPAID.length ? (
        grouped.UNPAID.map(renderInvoiceCard)
      ) : (
        <Text type="secondary">Không có hóa đơn.</Text>
      ),
    },
    {
      key: "PAID",
      label: `Đã thanh toán (${grouped.PAID.length})`,
      children: grouped.PAID.length ? (
        grouped.PAID.map(renderInvoiceCard)
      ) : (
        <Text type="secondary">Không có hóa đơn.</Text>
      ),
    },
    {
      key: "EXPIRED",
      label: `Hết hạn (${grouped.EXPIRED.length})`,
      children: grouped.EXPIRED.length ? (
        grouped.EXPIRED.map(renderInvoiceCard)
      ) : (
        <Text type="secondary">Không có hóa đơn.</Text>
      ),
    },
  ];

  // Modal info
  const modalLeftMs =
    selectedInvoice?.paymentExpiresAt != null
      ? new Date(selectedInvoice.paymentExpiresAt).getTime() - nowMs
      : null;

  const modalExpired = modalLeftMs != null && modalLeftMs <= 0;

  return (
    <div style={{ padding: 16 }}>
      <Card style={{ borderRadius: 16 }}>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Space style={{ justifyContent: "space-between", width: "100%" }}>
            <Title level={4} style={{ margin: 0 }}>
              Tiền phòng
            </Title>
            <Space>
              {loading ? <Spin size="small" /> : null}
              <Button onClick={fetchInvoices} loading={loading}>
                Tải lại
              </Button>
            </Space>
          </Space>

          <Tabs
            activeKey={activeTab}
            onChange={(k) => setActiveTab(k as TabKey)}
            items={items}
          />
        </Space>
      </Card>

      <Modal
        open={payModalOpen}
        onCancel={closePayConfirm}
        title={
          <Space>
            <ExclamationCircleOutlined style={{ color: "#faad14" }} />
            <span>Xác nhận thanh toán VNPAY</span>
          </Space>
        }
        okText="Thanh toán"
        cancelText="Hủy"
        okButtonProps={{
          loading: selectedInvoice ? payingId === selectedInvoice.id : false,
          disabled: !selectedInvoice || modalExpired,
        }}
        onOk={onConfirmPayVnpay}
      >
        {!selectedInvoice ? null : (
          <Space direction="vertical" size={10} style={{ width: "100%" }}>
            <Text>
              Bạn sắp thanh toán hóa đơn{" "}
              <Text strong>#{selectedInvoice.id}</Text>.
            </Text>

            <div style={{ lineHeight: 1.8 }}>
              <Text type="secondary">Phòng:</Text>{" "}
              <Text strong>{selectedInvoice.roomNumber}</Text>
              <br />
              <Text type="secondary">Kỳ:</Text>{" "}
              <Text strong>{selectedInvoice.semesterCode}</Text>
              <br />
              <Text type="secondary">Số tiền:</Text>{" "}
              <Text strong style={{ color: "#1677ff" }}>
                {formatVnd(selectedInvoice.amount)}
              </Text>
            </div>

            {selectedInvoice.paymentExpiresAt ? (
              <Space>
                <Text type="secondary">Thời gian còn lại:</Text>
                <Tag
                  color={
                    modalExpired
                      ? "red"
                      : modalLeftMs != null && modalLeftMs <= 60_000
                      ? "red"
                      : "blue"
                  }
                >
                  {modalLeftMs == null ? "--" : formatCountdown(modalLeftMs)}
                </Tag>
                {modalExpired ? <Tag color="red">Đã hết hạn</Tag> : null}
              </Space>
            ) : (
              <Tag>Không có hạn thanh toán</Tag>
            )}

            <Text type="secondary">
              Sau khi bấm <Text strong>Thanh toán</Text>, bạn sẽ được chuyển
              sang trang VNPAY để hoàn tất giao dịch.
            </Text>
          </Space>
        )}
      </Modal>
    </div>
  );
}
