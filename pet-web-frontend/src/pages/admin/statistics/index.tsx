import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Select,
  Empty,
  Skeleton,
  Space,
  Table,
  List,
  Statistic,
  Progress,
  Divider,
  Descriptions
} from 'antd'
import {
  SearchOutlined,
  EyeOutlined,
  PlusOutlined,
  ClockCircleOutlined,
  UserOutlined,
  HomeOutlined,
  CalendarOutlined,
  FileTextOutlined,
  PawOutlined,
  HeartOutlined,
  TeamOutlined,
  TrendingUpOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  Species,
  SpeciesLabel,
  PetStatus,
  PetStatusLabel,
  ApplicationStatus
} from '@/types'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { Option } = Select

interface MonthlyStats {
  month: string
  adoptionCount: number
  applicationCount: number
  successRate: number
}

interface SpeciesStats {
  species: Species
  total: number
  available: number
  adopted: number
  percentage: number
}

interface TopAdopter {
  name: string
  phone: string
  adoptionCount: number
  lastAdoptionDate: string
}

const mockMonthlyStats: MonthlyStats[] = [
  { month: '2024-01', adoptionCount: 45, applicationCount: 68, successRate: 66.2 },
  { month: '2024-02', adoptionCount: 52, applicationCount: 76, successRate: 68.4 },
  { month: '2024-03', adoptionCount: 61, applicationCount: 85, successRate: 71.8 },
  { month: '2024-04', adoptionCount: 58, applicationCount: 82, successRate: 70.7 },
  { month: '2024-05', adoptionCount: 67, applicationCount: 92, successRate: 72.8 },
  { month: '2024-06', adoptionCount: 73, applicationCount: 98, successRate: 74.5 }
]

const mockSpeciesStats: SpeciesStats[] = [
  { species: Species.CAT, total: 520, available: 45, adopted: 432, percentage: 83.1 },
  { species: Species.DOG, total: 380, available: 28, adopted: 324, percentage: 85.3 },
  { species: Species.RABBIT, total: 120, available: 12, adopted: 98, percentage: 81.7 },
  { species: Species.HAMSTER, total: 85, available: 8, adopted: 72, percentage: 84.7 },
  { species: Species.BIRD, total: 45, available: 5, adopted: 36, percentage: 80.0 },
  { species: Species.OTHER, total: 30, available: 3, adopted: 24, percentage: 80.0 }
]

const mockTopAdopters: TopAdopter[] = [
  { name: '张三', phone: '138****8001', adoptionCount: 5, lastAdoptionDate: '2024-03-15' },
  { name: '李四', phone: '138****8002', adoptionCount: 4, lastAdoptionDate: '2024-03-10' },
  { name: '王五', phone: '138****8003', adoptionCount: 3, lastAdoptionDate: '2024-02-28' },
  { name: '赵六', phone: '138****8004', adoptionCount: 3, lastAdoptionDate: '2024-02-15' },
  { name: '钱七', phone: '138****8005', adoptionCount: 2, lastAdoptionDate: '2024-03-05' }
]

const summaryStats = {
  totalPets: 1180,
  availablePets: 101,
  adoptedPets: 986,
  totalApplications: 501,
  successRate: 70.5,
  averageWaitingDays: 14.2,
  activeShelters: 32,
  totalAdopters: 456
}

const getSpeciesColor = (species: Species) => {
  const colors: Record<Species, string> = {
    [Species.CAT]: '#FF6B6B',
    [Species.DOG]: '#4ECDC4',
    [Species.RABBIT]: '#FFE66D',
    [Species.HAMSTER]: '#667eea',
    [Species.BIRD]: '#FFA96B',
    [Species.OTHER]: '#8C8C8C'
  }
  return colors[species] || '#8C8C8C'
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export default function StatisticsPage() {
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<string>('6m')
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([])
  const [speciesStats, setSpeciesStats] = useState<SpeciesStats[]>([])
  const [topAdopters, setTopAdopters] = useState<TopAdopter[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setMonthlyStats(mockMonthlyStats)
      setSpeciesStats(mockSpeciesStats)
      setTopAdopters(mockTopAdopters)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const columns: ColumnsType<TopAdopter> = [
    {
      title: '排名',
      key: 'rank',
      width: 80,
      render: (_, __, index) => (
        <Text strong style={{
          color: index === 0 ? '#FAAD14' : index === 1 ? '#A9A9A9' : index === 2 ? '#CD7F32' : '#8C8C8C',
          fontSize: index < 3 ? 18 : 14
        }}>
          {index === 0 && '🥇'}
          {index === 1 && '🥈'}
          {index === 2 && '🥉'}
          {index > 2 && `#${index + 1}`}
        </Text>
      )
    },
    {
      title: '领养人',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      render: (name, record) => (
        <div>
          <Text strong>{name}</Text>
          <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
            {record.phone}
          </Text>
        </div>
      )
    },
    {
      title: '领养数量',
      dataIndex: 'adoptionCount',
      key: 'adoptionCount',
      width: 120,
      render: (count) => (
        <Tag color={count >= 4 ? 'success' : count >= 2 ? 'processing' : 'default'}>
          {count} 次
        </Tag>
      )
    },
    {
      title: '最近领养时间',
      dataIndex: 'lastAdoptionDate',
      key: 'lastAdoptionDate',
      width: 150,
      render: (date) => formatDate(date)
    }
  ]

  const renderMonthlyTrend = () => {
    if (monthlyStats.length === 0) {
      return <Empty description="暂无数据" />
    }

    const maxValue = Math.max(
      ...monthlyStats.map(m => Math.max(m.adoptionCount, m.applicationCount))
    )

    return (
      <div style={{ marginTop: 16 }}>
        {monthlyStats.map((month, index) => (
          <div key={month.month} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text strong>
                {dayjs(month.month).format('YYYY年MM月')}
              </Text>
              <Space>
                <Text type="secondary">
                  成功率：
                  <Text strong style={{ color: '#52C41A' }}>
                    {month.successRate}%
                  </Text>
                </Text>
              </Space>
            </div>
            <div style={{ position: 'relative', height: 40 }}>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  height: 16,
                  width: `${(month.applicationCount / maxValue) * 100}%`,
                  background: 'linear-gradient(90deg, #1890FF 0%, #69C0FF 100%)',
                  borderRadius: 8,
                  transition: 'width 0.5s ease'
                }}
              >
                <Text
                  style={{
                    position: 'absolute',
                    right: -60,
                    top: -1,
                    color: '#1890FF',
                    fontSize: 12,
                    fontWeight: 'bold'
                  }}
                >
                  {month.applicationCount} 申请
                </Text>
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  height: 16,
                  width: `${(month.adoptionCount / maxValue) * 100}%`,
                  background: 'linear-gradient(90deg, #52C41A 0%, #95DE64 100%)',
                  borderRadius: 8,
                  transition: 'width 0.5s ease'
                }}
              >
                <Text
                  style={{
                    position: 'absolute',
                    right: -60,
                    top: -1,
                    color: '#52C41A',
                    fontSize: 12,
                    fontWeight: 'bold'
                  }}
                >
                  {month.adoptionCount} 领养
                </Text>
              </div>
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 24 }}>
          <Space>
            <div style={{ width: 16, height: 16, background: '#1890FF', borderRadius: 4 }} />
            <Text type="secondary">申请数量</Text>
          </Space>
          <Space>
            <div style={{ width: 16, height: 16, background: '#52C41A', borderRadius: 4 }} />
            <Text type="secondary">领养数量</Text>
          </Space>
        </div>
      </div>
    )
  }

  const renderSpeciesDistribution = () => {
    if (speciesStats.length === 0) {
      return <Empty description="暂无数据" />
    }

    const total = speciesStats.reduce((sum, s) => sum + s.total, 0)

    return (
      <div style={{ marginTop: 16 }}>
        {speciesStats.map((species, index) => (
          <div key={species.species} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Space>
                <Tag color={getSpeciesColor(species.species)}>
                  {SpeciesLabel[species.species]}
                </Tag>
                <Text type="secondary">
                  共 {species.total} 只
                </Text>
              </Space>
              <Space>
                <Tag color="success">{species.adopted} 已领养</Tag>
                <Tag color="processing">{species.available} 待领养</Tag>
              </Space>
            </div>
            <Progress
              percent={species.percentage}
              strokeColor={getSpeciesColor(species.species)}
              format={() => `领养率 ${species.percentage}%`}
            />
          </div>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <Skeleton active paragraph={{ rows: 15 }} />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          <TrendingUpOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
          数据统计
        </Title>
        <Select
          value={timeRange}
          onChange={setTimeRange}
          style={{ width: 150 }}
        >
          <Option value="1m">近1个月</Option>
          <Option value="3m">近3个月</Option>
          <Option value="6m">近6个月</Option>
          <Option value="1y">近1年</Option>
        </Select>
      </div>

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
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>总宠物数</Text>}
              value={summaryStats.totalPets}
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
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>已领养</Text>}
              value={summaryStats.adoptedPets}
              prefix={<HeartOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              suffix={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>只</Text>}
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
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>总申请数</Text>}
              value={summaryStats.totalApplications}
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
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>领养成功率</Text>}
              value={summaryStats.successRate}
              prefix={<CheckCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              suffix={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>%</Text>}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #1890FF 0%, #40A9FF 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>平均等待天数</Text>}
              value={summaryStats.averageWaitingDays}
              prefix={<ClockCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              suffix={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>天</Text>}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #722ED1 0%, #B37FEB 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>合作救助站</Text>}
              value={summaryStats.activeShelters}
              prefix={<HomeOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              suffix={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>家</Text>}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #52C41A 0%, #73D13D 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>待领养</Text>}
              value={summaryStats.availablePets}
              prefix={<PawOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              suffix={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>只</Text>}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #FA8C16 0%, #FFC53D 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>累计领养人</Text>}
              value={summaryStats.totalAdopters}
              prefix={<UserOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              suffix={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>人</Text>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <TrendingUpOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                月度领养趋势
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
            bodyStyle={{ padding: 16 }}
          >
            {renderMonthlyTrend()}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <PawOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                各物种领养分布
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
            bodyStyle={{ padding: 16 }}
          >
            {renderSpeciesDistribution()}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card
            title={
              <span>
                <HeartOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                爱心领养人排行榜
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
            bodyStyle={{ padding: 16 }}
          >
            <Table
              columns={columns}
              dataSource={topAdopters}
              pagination={false}
              rowKey="name"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
