import { Layout, Menu, Button, Dropdown, Avatar, theme } from 'antd'
import {
  DashboardOutlined,
  TeamOutlined,
  FileTextOutlined,
  CalendarOutlined,
  BarChartOutlined,
  UserOutlined,
  LogoutOutlined,
  HomeOutlined,
  PawOutlined
} from '@ant-design/icons'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useUserStore, selectCurrentUser } from '@/store/userStore'

const { Header, Content, Footer, Sider } = Layout

export default function AdminLayout() {
  const {
    token: { colorBgContainer }
  } = theme.useToken()

  const location = useLocation()
  const navigate = useNavigate()
  const user = useUserStore(selectCurrentUser)
  const logout = useUserStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userMenuItems = [
    {
      key: 'home',
      icon: <HomeOutlined />,
      label: <Link to="/">返回首页</Link>
    },
    {
      key: 'divider',
      type: 'divider' as const
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ]

  const menuItems = [
    {
      key: '/admin/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/admin/dashboard">工作台</Link>
    },
    {
      key: '/admin/pets',
      icon: <PawOutlined />,
      label: <Link to="/admin/pets">宠物管理</Link>
    },
    {
      key: '/admin/applications',
      icon: <FileTextOutlined />,
      label: <Link to="/admin/applications">申请审核</Link>
    },
    {
      key: '/admin/follow-ups',
      icon: <CalendarOutlined />,
      label: <Link to="/admin/follow-ups">回访管理</Link>
    },
    {
      key: '/admin/statistics',
      icon: <BarChartOutlined />,
      label: <Link to="/admin/statistics">数据统计</Link>
    }
  ]

  const getSelectedKeys = () => {
    return [location.pathname]
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={240}
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: colorBgContainer,
          borderRight: '1px solid #F0F0F0'
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #F0F0F0',
            padding: '0 16px'
          }}
        >
          <PawOutlined
            style={{
              fontSize: 24,
              color: '#FF6B6B',
              marginRight: 8
            }}
          />
          <span
            style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: '#262626'
            }}
          >
            管理后台
          </span>
        </div>

        <Menu
          mode="inline"
          selectedKeys={getSelectedKeys()}
          items={menuItems}
          style={{
            borderRight: 'none',
            padding: '16px 8px'
          }}
        />
      </Sider>

      <Layout style={{ marginLeft: 240 }}>
        <Header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            background: colorBgContainer,
            padding: '0 24px',
            height: 64,
            borderBottom: '1px solid #F0F0F0'
          }}
        >
          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 20
              }}
            >
              <Avatar
                size={32}
                icon={<UserOutlined />}
                style={{
                  background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)'
                }}
              />
              <span
                style={{
                  marginLeft: 8,
                  color: '#595959',
                  fontSize: 14,
                  fontWeight: 500
                }}
              >
                {user?.nickname || user?.username}
              </span>
            </div>
          </Dropdown>
        </Header>

        <Content
          style={{
            padding: '24px',
            background: '#FAFAFA',
            minHeight: 'calc(100vh - 64px - 70px)'
          }}
        >
          <Outlet />
        </Content>

        <Footer
          style={{
            textAlign: 'center',
            background: colorBgContainer,
            borderTop: '1px solid #F0F0F0'
          }}
        >
          <div style={{ color: '#8C8C8C', fontSize: 12 }}>
            宠物领养系统管理后台 ©{new Date().getFullYear()}
          </div>
        </Footer>
      </Layout>
    </Layout>
  )
}
