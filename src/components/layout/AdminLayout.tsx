import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'

const { Header, Content } = Layout

export default function AdminLayout() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ color: '#fff', fontWeight: 600 }}>Admin Area</Header>
      <Content style={{ padding: 24 }}>
        <Outlet />
      </Content>
    </Layout>
  )
}

