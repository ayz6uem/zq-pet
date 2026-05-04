import { useState } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Checkbox,
  Divider,
  message,
  Tabs
} from 'antd'
import {
  UserOutlined,
  LockOutlined,
  PawOutlined,
  WechatOutlined,
  QqOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useUserStore } from '@/store/userStore'

const { Title, Text } = Typography
const { TabPane } = Tabs

interface LoginForm {
  username: string
  password: string
  remember: boolean
}

interface RegisterForm {
  username: string
  password: string
  confirmPassword: string
  nickname: string
  phone: string
  agreement: boolean
}

export default function LoginPage() {
  const navigate = useNavigate()
  const setUser = useUserStore((state) => state.setUser)
  const setToken = useUserStore((state) => state.setToken)

  const [loginForm] = Form.useForm<LoginForm>()
  const [registerForm] = Form.useForm<RegisterForm>()
  const [loading, setLoading] = useState(false)

  const handleLogin = async (values: LoginForm) => {
    setLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const role = values.username === 'admin' ? 'ADMIN' : values.username === 'shelter' ? 'SHELTER' : 'USER'

      setUser({
        id: 1,
        username: values.username,
        nickname: values.username === 'admin' ? '管理员' : values.username === 'shelter' ? '救助站' : '普通用户',
        avatar: undefined,
        role: role
      })

      setToken('mock-token-' + Date.now())

      message.success('登录成功')

      if (role === 'ADMIN' || role === 'SHELTER') {
        navigate('/admin/dashboard')
      } else {
        navigate('/')
      }
    } catch (error) {
      message.error('登录失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (values: RegisterForm) => {
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }

    setLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      message.success('注册成功，请登录')
    } catch (error) {
      message.error('注册失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 50%, #4ECDC4 100%)',
        padding: 24
      }}
    >
      <div
        style={{
          position: 'fixed',
          top: -100,
          left: -100,
          fontSize: 300,
          opacity: 0.05,
          color: 'white'
        }}
      >
        <PawOutlined />
      </div>
      <div
        style={{
          position: 'fixed',
          bottom: -100,
          right: -100,
          fontSize: 300,
          opacity: 0.05,
          color: 'white'
        }}
      >
        <PawOutlined />
      </div>

      <Card
        style={{
          width: '100%',
          maxWidth: 480,
          borderRadius: 24,
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          zIndex: 10
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}
          >
            <PawOutlined style={{ fontSize: 40, color: 'white' }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            宠物领养系统
          </Title>
          <Text type="secondary">用爱温暖每一个生命</Text>
        </div>

        <Tabs defaultActiveKey="login" centered>
          <TabPane tab="登录" key="login">
            <Form
              form={loginForm}
              name="login"
              onFinish={handleLogin}
              initialValues={{ remember: true }}
              size="large"
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="用户名"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="密码"
                />
              </Form.Item>

              <Form.Item>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox>记住我</Checkbox>
                  </Form.Item>
                  <a href="#">忘记密码？</a>
                </div>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  style={{ height: 48, fontSize: 16 }}
                >
                  登录
                </Button>
              </Form.Item>
            </Form>

            <Divider>其他登录方式</Divider>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
              <Button
                shape="circle"
                size="large"
                icon={<WechatOutlined style={{ fontSize: 20, color: '#07C160' }} />}
              />
              <Button
                shape="circle"
                size="large"
                icon={<QqOutlined style={{ fontSize: 20, color: '#12B7F5' }} />}
              />
            </div>
          </TabPane>

          <TabPane tab="注册" key="register">
            <Form
              form={registerForm}
              name="register"
              onFinish={handleRegister}
              size="large"
            >
              <Form.Item
                name="username"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, message: '用户名至少3个字符' }
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="用户名"
                />
              </Form.Item>

              <Form.Item
                name="nickname"
                rules={[{ required: true, message: '请输入昵称' }]}
              >
                <Input placeholder="昵称" />
              </Form.Item>

              <Form.Item
                name="phone"
                rules={[
                  { required: true, message: '请输入手机号' },
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
                ]}
              >
                <Input placeholder="手机号" />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码至少6个字符' }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="密码"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                rules={[
                  { required: true, message: '请确认密码' }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="确认密码"
                />
              </Form.Item>

              <Form.Item
                name="agreement"
                valuePropName="checked"
                rules={[
                  {
                    validator: (_, value) =>
                      value ? Promise.resolve() : Promise.reject(new Error('请同意用户协议')),
                  },
                ]}
              >
                <Checkbox>
                  我已阅读并同意 <a href="#">用户协议</a> 和 <a href="#">隐私政策</a>
                </Checkbox>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  style={{ height: 48, fontSize: 16 }}
                >
                  注册
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            测试账号: admin (管理员) / shelter (救助站) / user (普通用户)，密码任意
          </Text>
        </div>
      </Card>
    </div>
  )
}
