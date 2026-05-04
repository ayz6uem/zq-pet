import { Layout, Menu, Button, Dropdown, Avatar, Badge } from 'antd'
import {
  HomeOutlined,
  SearchOutlined,
  TeamOutlined,
  UserOutlined,
  FileTextOutlined,
  SettingOutlined,
  LogoutOutlined,
  LoginOutlined,
  PawOutlined
} from '@ant-design/icons'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useUserStore, selectCurrentUser, selectIsAuthenticated, selectIsAdmin, selectIsShelter } from '@/store/userStore'

const { Header, Content, Footer, Sider } = Layout

export default function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useUserStore(selectCurrentUser)
  const isAuthenticated = useUserStore(selectIsAuthenticated)
  const isAdmin = useUserStore(selectIsAdmin)
  const isShelter = useUserStore(selectIsShelter)
  const logout = useUserStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link to="/adoption">我的资料</Link>
    },
    {
      key: 'applications',
      icon: <FileTextOutlined />,
      label: <Link to="/my-applications">我的申请</Link>
    },
    ...(isAdmin || isShelter
      ? [
          {
            key: 'admin',
            icon: <SettingOutlined />,
            label: <Link to="/admin">管理后台</Link>
          }
        ]
      : []),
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
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to="/">首页</Link>
    },
    {
      key: '/pets',
      icon: <PawOutlined />,
      label: <Link to="/pets">宠物列表</Link>
    },
    {
      key: '/shelters',
      icon: <TeamOutlined />,
      label: <Link to="/shelters">救助站</Link>
    },
    {
      key: '/adoption',
      icon: <SearchOutlined />,
      label: <Link to="/adoption">智能匹配</Link>
    }
  ]

  const getSelectedKeys = () => {
    const path = location.pathname
    if (path.startsWith('/pets/')) {
      return ['/pets']
    }
    if (path.startsWith('/follow-up/')) {
      return ['/my-applications']
    }
    return [path]
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
          padding: '0 24px',
          height: 64
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginRight: 48
          }}
        >
          <PawOutlined
            style={{
              fontSize: 28,
              color: 'white',
              marginRight: 12
            }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: 'white'
            }}
          >
            宠物领养系统
          </span>
        </div>

        <Menu
          mode="horizontal"
          selectedKeys={getSelectedKeys()}
          items={menuItems}
          style={{
            flex: 1,
            minWidth: 0,
            background: 'transparent',
            borderBottom: 'none'
          }}
          theme="dark"
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {isAuthenticated ? (
            <>
              <Link to="/my-applications">
                <Badge count={3} size="small">
                  <Button
                    type="text"
                    icon={<FileTextOutlined />}
                    style={{ color: 'white', fontSize: 18 }}
                  />
                </Badge>
              </Link>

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
                    borderRadius: 20,
                    background: 'rgba(255, 255, 255, 0.2)'
                  }}
                >
                  <Avatar
                    size={32}
                    icon={<UserOutlined />}
                    style={{
                      background: 'linear-gradient(135deg, #FFE66D 0%, #FFA96B 100%)'
                    }}
                  />
                  <span
                    style={{
                      marginLeft: 8,
                      color: 'white',
                      fontSize: 14,
                      fontWeight: 500
                    }}
                  >
                    {user?.nickname || user?.username}
                  </span>
                </div>
              </Dropdown>
            </>
          ) : (
            <Link to="/login">
              <Button
                type="text"
                icon={<LoginOutlined />}
                style={{ color: 'white', fontSize: 14, fontWeight: 500 }}
              >
                登录
              </Button>
            </Link>
          )}
        </div>
      </Header>

      <Layout>
        <Content
          style={{
            padding: '24px',
            background: '#FFF5F5',
            minHeight: 'calc(100vh - 64px - 70px)'
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      <Footer
        style={{
          textAlign: 'center',
          background: 'white',
          borderTop: '1px solid #F0F0F0'
        }}
      >
        <div style={{ marginBottom: 8 }}>
          <PawOutlined style={{ color: '#FF6B6B', fontSize: 20 }} />
          <span style={{ marginLeft: 8, color: '#8C8C8C' }}>
            宠物领养系统 ©{new Date().getFullYear()} Created with ❤️
          </span>
        </div>
        <div style={{ color: '#BFBFBF', fontSize: 12 }}>
          让每一个生命都有一个温暖的家
        </div>
      </Footer>
    </Layout>
  )
}
