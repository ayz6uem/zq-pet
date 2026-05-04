import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Typography,
  Tag,
  Empty,
  Skeleton,
  Space,
  List,
  Avatar,
  Divider,
  Statistic,
  Progress
} from 'antd'
import {
  PawOutlined,
  HeartOutlined,
  TeamOutlined,
  CalendarOutlined,
  TrendingUpOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons'

const { Title, Text } = Typography

interface DashboardStats {
  totalPets: number
  availablePets: number
  adoptedPets: number
  pendingApplications: number
  totalApplications: number
  successRate: number
  averageWaitingDays: number
  activeShelters: number
}

interface RecentApplication {
  id: number
  petName: string
  petImage: string
  adopterName: string
  status: string
  submittedAt: string
}

interface RecentPet {
  id: number
  name: string
  image: string
  species: string
  breed: string
  status: string
  createdAt: string
}

const mockStats: DashboardStats = {
  totalPets: 128,
  availablePets: 45,
  adoptedPets: 1024,
  pendingApplications: 12,
  totalApplications: 1536,
  successRate: 67.5,
  averageWaitingDays: 14,
  activeShelters: 32
}

const mockRecentApplications: RecentApplication[] = [
  {
    id: 1,
    petName: '小白',
    petImage: 'https://loremflickr.com/100/100/cat,kitten',
    adopterName: '张三',
    status: 'UNDER_REVIEW',
    submittedAt: '2024-03-15T10:30:00Z'
  },
  {
    id: 2,
    petName: '旺财',
    petImage: 'https://loremflickr.com/100/100/dog,golden',
    adopterName: '李四',
    status: 'APPROVED',
    submittedAt: '2024-03-14T14:20:00Z'
  },
  {
    id: 3,
    petName: '花花',
    petImage: 'https://loremflickr.com/100/100/cat,cute',
    adopterName: '王五',
    status: 'SUBMITTED',
    submittedAt: '2024-03-15T09:15:00Z'
  }
]

const mockRecentPets: RecentPet[] = [
  {
    id: 1,
    name: '团团',
    image: 'https://loremflickr.com/100/100/rabbit,cute',
    species: 'RABBIT',
    breed: '垂耳兔',
    status: 'AVAILABLE',
    createdAt: '2024-03-15T08:00:00Z'
  },
  {
    id: 2,
    name: '豆豆',
    image: 'https://loremflickr.com/100/100/hamster,cute',
    species: 'HAMSTER',
    breed: '金丝熊',
    status: 'AVAILABLE',
    createdAt: '2024-03-14T10:00:00Z'
  },
  {
    id: 3,
    name: '小黑',
    image: 'https://loremflickr.com/100/100/dog,puppy',
    species: 'DOG',
    breed: '柯基',
    status: 'ADOPTED',
    createdAt: '2024-03-10T08:00:00Z'
  }
]

const statusColorMap: Record<string, string> = {
  'SUBMITTED': 'default',
  'UNDER_REVIEW': 'processing',
  'HOME_VISIT_SCHEDULED': 'warning',
  'APPROVED': 'success',
  'ADOPTED': 'success',
  'REJECTED': 'error',
  'AVAILABLE': 'success',
  'RESERVED': 'warning'
}

const statusLabelMap: Record<string, string> = {
  'SUBMITTED': '已提交',
  'UNDER_REVIEW': '审核中',
  'HOME_VISIT_SCHEDULED': '家访已安排',
  'APPROVED': '已批准',
  'ADOPTED': '已领养',
  'REJECTED': '已拒绝',
  'AVAILABLE': '待领养',
  'RESERVED': '已预约'
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentApplications, setRecentApplications] = useState<RecentApplication[]>([])
  const [recentPets, setRecentPets] = useState<RecentPet[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setStats(mockStats)
      setRecentApplications(mockRecentApplications)
      setRecentPets(mockRecentPets)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div className="animate-fade-in">
        <Skeleton active paragraph={{ rows: 15 }} />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <Title level={3} style={{ marginBottom: 24 }}>
        <PawOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
        工作台
      </Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>待领养宠物</Text>}
              value={stats?.availablePets || 0}
              prefix={<PawOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>已成功领养</Text>}
              value={stats?.adoptedPets || 0}
              prefix={<HeartOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #FFE66D 0%, #FFA96B 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>待处理申请</Text>}
              value={stats?.pendingApplications || 0}
              prefix={<FileTextOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>合作救助站</Text>}
              value={stats?.activeShelters || 0}
              prefix={<TeamOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12}>
          <Card
            title={
              <span>
                <TrendingUpOutlined style={{ color: '#52C41A', marginRight: 8 }} />
                领养成功率
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
          >
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Progress
                type="circle"
                percent={stats?.successRate || 0}
                strokeColor={{
                  '0%': '#FF6B6B',
                  '100%': '#4ECDC4'
                }}
                size={120}
                format={(percent) => `${percent}%`}
              />
              <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
                总申请数 {stats?.totalApplications || 0} 次
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card
            title={
              <span>
                <ClockCircleOutlined style={{ color: '#FAAD14', marginRight: 8 }} />
                平均等待时间
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
          >
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Text style={{ fontSize: 48, fontWeight: 'bold', color: '#FF6B6B' }}>
                {stats?.averageWaitingDays || 0}
              </Text>
              <Text style={{ fontSize: 18, color: '#8C8C8C', marginLeft: 8 }}>天</Text>
              <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
                从申请到完成领养的平均时间
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <FileTextOutlined style={{ color: '#1890FF', marginRight: 8 }} />
                最近申请
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
          >
            <List
              dataSource={recentApplications}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        size={48}
                        src={item.petImage}
                        style={{ borderRadius: 8 }}
                      />
                    }
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text strong>{item.petName}</Text>
                        <Tag color={statusColorMap[item.status]}>
                          {statusLabelMap[item.status]}
                        </Tag>
                      </div>
                    }
                    description={
                      <div>
                        <Text type="secondary">申请人：{item.adopterName}</Text>
                        <Text type="secondary" style={{ marginLeft: 16 }}>
                          {formatDate(item.submittedAt)}
                        </Text>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <PawOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                最近发布的宠物
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
          >
            <List
              dataSource={recentPets}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        size={48}
                        src={item.image}
                        style={{ borderRadius: 8 }}
                      />
                    }
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text strong>{item.name}</Text>
                        <Tag color={statusColorMap[item.status]}>
                          {statusLabelMap[item.status]}
                        </Tag>
                      </div>
                    }
                    description={
                      <div>
                        <Text type="secondary">{item.breed}</Text>
                        <Text type="secondary" style={{ marginLeft: 16 }}>
                          {formatDate(item.createdAt)}
                        </Text>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
