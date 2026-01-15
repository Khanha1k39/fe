import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Card,
  Result,
  Button,
  Spin,
  Typography,
  Descriptions,
  Space,
  Tag,
  Alert,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
  HomeOutlined,
  ReloadOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import apiClient from "@/services/api/axiosService";

const { Title, Text } = Typography;

type PaymentResult = {
  success: boolean;
  message: string;
  paymentCode?: string;
  amount?: number;
  transactionId?: string;
  bankCode?: string;
  cardType?: string;
  payDate?: string;
  verified?: boolean; // Đánh dấu đã verify với backend chưa
  backendError?: boolean; // Backend có lỗi không
};

export default function VnPayResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handlePaymentReturn = async () => {
      try {
        setLoading(true);
        setError(null);

        // Lấy tất cả query parameters từ VNPay
        const vnpParams: Record<string, string> = {};
        searchParams.forEach((value, key) => {
          vnpParams[key] = value;
        });

        // Kiểm tra xem có response code không
        const responseCode = searchParams.get("vnp_ResponseCode");
        const transactionNo = searchParams.get("vnp_TransactionNo");
        const amount = searchParams.get("vnp_Amount");
        const txnRef = searchParams.get("vnp_TxnRef");
        const bankCode = searchParams.get("vnp_BankCode");
        const cardType = searchParams.get("vnp_CardType");
        const payDate = searchParams.get("vnp_PayDate");

        if (!responseCode) {
          setError("Không nhận được thông tin từ VNPay");
          setLoading(false);
          return;
        }

        // Parse thông tin từ VNPay params trước
        const vnpaySuccess = responseCode === "00";
        const vnpayResult: PaymentResult = {
          success: vnpaySuccess,
          message: vnpaySuccess
            ? "Thanh toán thành công (chưa verify với backend)"
            : `Thanh toán thất bại (Mã lỗi: ${responseCode})`,
          paymentCode: txnRef || undefined,
          amount: amount ? parseInt(amount) / 100 : undefined,
          transactionId: transactionNo || undefined,
          bankCode: bankCode || undefined,
          cardType: cardType || undefined,
          payDate: payDate || undefined,
          verified: false,
          backendError: false,
        };

        // Gọi API backend để verify payment
        try {
          const { data: apiResponse } = await apiClient.get(
            "/payments/vnpay/return",
            {
              params: vnpParams,
            }
          );

          // Backend verify thành công
          if (apiResponse.success && apiResponse.data) {
            const backendSuccess = apiResponse.data.success === true;
            setResult({
              ...vnpayResult,
              success: backendSuccess,
              message:
                apiResponse.data.message ||
                (backendSuccess
                  ? "Thanh toán thành công"
                  : "Thanh toán thất bại"),
              verified: true,
              backendError: false,
            });
          } else {
            // Backend trả về nhưng verify không thành công
            setResult({
              ...vnpayResult,
              success: false,
              message:
                apiResponse.message || "Xác thực thanh toán không thành công",
              verified: false,
              backendError: false,
            });
          }
        } catch (apiError: any) {
          // Backend lỗi hoàn toàn (network error, server error, etc.)
          console.error("Backend verification error:", apiError);
          setResult({
            ...vnpayResult,
            verified: false,
            backendError: true,
            message: vnpaySuccess
              ? "Thanh toán thành công (không thể xác thực với backend)"
              : `Thanh toán thất bại (Mã lỗi: ${responseCode})`,
          });
        }
      } catch (err: any) {
        console.error("Error handling payment return:", err);
        setError(err.message || "Có lỗi xảy ra khi xử lý kết quả thanh toán");
      } finally {
        setLoading(false);
      }
    };

    handlePaymentReturn();
  }, [searchParams]);

  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return "N/A";
    try {
      // Format: yyyyMMddHHmmss
      const year = dateStr.substring(0, 4);
      const month = dateStr.substring(4, 6);
      const day = dateStr.substring(6, 8);
      const hour = dateStr.substring(8, 10);
      const minute = dateStr.substring(10, 12);
      const second = dateStr.substring(12, 14);
      return `${day}/${month}/${year} ${hour}:${minute}:${second}`;
    } catch {
      return dateStr;
    }
  };

  const formatAmount = (amount: number | undefined) => {
    if (!amount) return "N/A";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(to right, #6a11cb 0%, #2575fc 100%)",
        }}
      >
        <Card style={{ borderRadius: 16, padding: 48 }}>
          <Space direction="vertical" align="center" size="large">
            <Spin
              indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
            />
            <Text>Đang xử lý kết quả thanh toán...</Text>
          </Space>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(to right, #6a11cb 0%, #2575fc 100%)",
          padding: 24,
        }}
      >
        <Card style={{ borderRadius: 16, maxWidth: 600, width: "100%" }}>
          <Result
            status="error"
            title="Lỗi xử lý thanh toán"
            subTitle={error}
            extra={[
              <Button
                type="primary"
                key="home"
                onClick={() => navigate("/")}
                icon={<HomeOutlined />}
              >
                Về trang chủ
              </Button>,
            ]}
          />
        </Card>
      </div>
    );
  }

  const isSuccess = result?.success === true;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(to right, #6a11cb 0%, #2575fc 100%)",
        padding: 24,
      }}
    >
      <Card style={{ borderRadius: 16, maxWidth: 700, width: "100%" }}>
        <Result
          status={isSuccess ? "success" : "error"}
          icon={isSuccess ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
          title={isSuccess ? "Thanh toán thành công!" : "Thanh toán thất bại"}
          subTitle={result?.message || "Không có thông tin"}
          extra={[
            <Button
              key="home"
              type="primary"
              onClick={() => navigate("/student")}
              icon={<HomeOutlined />}
            >
              Về trang chủ
            </Button>,
          ]}
        >
          {result && (
            <div style={{ marginTop: 24 }}>
              {/* Cảnh báo nếu verify không thành công
              {result.verified === false && (
                <Alert
                  message={
                    result.backendError
                      ? "Không thể xác thực với backend"
                      : "Xác thực thanh toán không thành công"
                  }
                  description={
                    result.backendError
                      ? "Hệ thống không thể kết nối với server để xác thực giao dịch. Vui lòng liên hệ admin để kiểm tra."
                      : "Giao dịch không được xác thực thành công bởi hệ thống. Vui lòng liên hệ admin để kiểm tra."
                  }
                  type="warning"
                  icon={<WarningOutlined />}
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              )} */}
              <Title level={5}>Chi tiết giao dịch</Title>
              <Descriptions bordered column={1} size="small">
                {result.paymentCode && (
                  <Descriptions.Item label="Mã thanh toán">
                    <Text strong>{result.paymentCode}</Text>
                  </Descriptions.Item>
                )}
                {result.transactionId && (
                  <Descriptions.Item label="Mã giao dịch VNPay">
                    <Text copyable>{result.transactionId}</Text>
                  </Descriptions.Item>
                )}
                {result.amount && (
                  <Descriptions.Item label="Số tiền">
                    <Text
                      strong
                      style={{ color: isSuccess ? "#52c41a" : "#ff4d4f" }}
                    >
                      {formatAmount(result.amount)}
                    </Text>
                  </Descriptions.Item>
                )}
                {result.bankCode && (
                  <Descriptions.Item label="Ngân hàng">
                    <Tag color="blue">{result.bankCode}</Tag>
                  </Descriptions.Item>
                )}
                {result.cardType && (
                  <Descriptions.Item label="Loại thẻ">
                    <Tag>{result.cardType}</Tag>
                  </Descriptions.Item>
                )}
                {result.payDate && (
                  <Descriptions.Item label="Thời gian thanh toán">
                    {formatDate(result.payDate)}
                  </Descriptions.Item>
                )}
              </Descriptions>
            </div>
          )}
        </Result>
      </Card>
    </div>
  );
}
