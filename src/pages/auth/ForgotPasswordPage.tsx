import { Card, Typography } from 'antd'

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <Card
        style={{ maxWidth: 520, width: '100%', borderRadius: 16, boxShadow: '0 12px 40px rgba(15,23,42,0.12)' }}
        bodyStyle={{ padding: 28, textAlign: 'center' }}
      >
        <Typography.Title level={3} style={{ marginBottom: 8 }}>
          Quên mật khẩu
        </Typography.Title>
        <Typography.Text type="secondary">
          Tính năng đang xây dựng. Vui lòng quay lại sau.
        </Typography.Text>
      </Card>
    </div>
  )
}

