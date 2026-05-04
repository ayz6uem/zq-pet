import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Empty,
  Skeleton,
  Space,
  List,
  Avatar,
  Divider,
  Input,
  Select
} from 'antd'
import {
  TeamOutlined,
  HomeOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  SearchOutlined,
  EyeOutlined,
  MapOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  ShelterStatus,
  ShelterResponseDTO,
  ShelterStatusLabel
} from '@/types'

const { Title, Text, Paragraph } = Typography
const { Option } = Select

const mockShelters: ShelterResponseDTO[] = [
  {
    id: 1,
    name: '阳光救助站',
    address: '北京市朝阳区幸福路123号',
    contactName: '张女士',
    contactPhone: '13800138000',
    contactEmail: 'contact@sunshine-shelter.com',
    description: '一家致力于救助流浪动物的非营利组织，成立于2015年，已成功救助超过1000只流浪动物。我们提供专业的医疗护理、行为训练，为每一只生命寻找温暖的家。',
    images: [
      'https://loremflickr.com/800/400/animal,shelter',
      'https://loremflickr.com/800/400/dog,cute'
    ],
    latitude: 39.9042,
    longitude: 116.4074,
    status: ShelterStatus.ACTIVE,
    distance: 2.5
  },
  {
    id: 2,
    name: '爱心救助站',
    address: '北京市海淀区爱心路456号',
    contactName: '李先生',
    contactPhone: '13900139000',
    contactEmail: 'contact@love-shelter.com',
    description: '专注于流浪猫救助的专业机构，拥有完善的疫苗接种和绝育计划。我们相信每一个小生命都值得被关爱。',
    images: [
      'https://loremflickr.com/800/400/cat,shelter',
      'https://loremflickr.com/800/400/cat,cute'
    ],
    latitude: 39.9542,
    longitude: 116.3574,
    status: ShelterStatus.ACTIVE,
    distance: 5.2
  },
  {
    id: 3,
    name: '希望救助站',
    address: '北京市丰台区希望路789号',
    contactName: '王女士',
    contactPhone: '13700137000',
    contactEmail: 'contact@hope-shelter.com',
    description: '一家综合性的流浪动物救助中心，接收各类流浪动物，包括猫、狗、兔子、仓鼠等。我们致力于为每一只生命找到合适的归宿。',
    images: [
      'https://loremflickr.com/800/400/pet,shelter',
      'https://loremflickr.com/800/400/rabbit,cute'
    ],
    latitude: 39.8542,
    longitude: 116.3074,
    status: ShelterStatus.ACTIVE,
    distance: 8.3
  }
]

export default function SheltersPage() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [shelters, setShelters] = useState<ShelterResponseDTO[]>([])
  const [keyword, setKeyword] = useState('')
  const [sortBy, setSortBy] = useState<string>('distance')

  useEffect(() => {
    const timer = setTimeout(() => {
      let filteredShelters = [...mockShelters]

      if (keyword) {
        const kw = keyword.toLowerCase()
        filteredShelters = filteredShelters.filter(s =>
          s.name.toLowerCase().includes(kw) ||
          s.address.toLowerCase().includes(kw)
        )
      }

      if (sortBy === 'distance') {
        filteredShelters.sort((a, b) => (a.distance || 0) - (b.distance || 0))
      } else if (sortBy === 'name') {
        filteredShelters.sort((a, b) => a.name.localeCompare(b.name))
      }

      setShelters(filteredShelters)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [keyword, sortBy])

  const formatDistance = (distance?: number) => {
    if (distance === undefined) return '未知距离'
    if (distance < 1) {
      return `${Math.round(distance * 1000)}米`
    }
    return `${distance.toFixed(1)}公里`
  }

  return (
    <div className="animate-fade-in">
      <div
        style={{
          background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)',
          borderRadius: 16,
          padding: '32px',
          marginBottom: 24
        }}
      >
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Title level={2} style={{ color: 'white', margin: 0 }}>
              <TeamOutlined style={{ marginRight: 8 }} />
              救助站列表
            </Title>
            <Text
              style={{
                color: 'rgba(255,255,255,0.9)',
                display: 'block',
                marginTop: 8
              }}
            >
              选择离您最近的救助站，为可爱的生命找到一个温暖的家
            </Text>
          </Col>
          <Col xs={24} md={12}>
            <Space.Compact style={{ width: '100%' }}>
              <Input
                placeholder="搜索救助站名称或地址..."
                prefix={<SearchOutlined />}
                style={{ width: '70%' }}
                size="large"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                allowClear
              />
              <Select
                value={sortBy}
                onChange={setSortBy}
                style={{ width: '30%' }}
                size="large"
              >
                <Option value="distance">按距离排序</Option>
                <Option value="name">按名称排序</Option>
              </Select>
            </Space.Compact>
          </Col>
        </Row>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card
            size="small"
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #E6F7FF 0%, #BAE7FF 100%)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ fontSize: 12 }}>合作救助站</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1890FF', marginTop: 4 }}>
                {shelters.length}
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            size="small"
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #F6FFED 0%, #B7EB8F 100%)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ fontSize: 12 }}>5公里内</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#52C41A', marginTop: 4 }}>
                {shelters.filter(s => (s.distance || 0) <= 5).length}
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            size="small"
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #FFFBE6 0%, #FFE58F 100%)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ fontSize: 12 }}>最近距离</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#FAAD14', marginTop: 4 }}>
                {shelters.length > 0 ? formatDistance(shelters[0].distance) : '-'}
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            size="small"
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #FFF2F0 0%, #FFA39E 100%)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ fontSize: 12 }}>地图模式</Text>
              <div style={{ marginTop: 8 }}>
                <Button
                  type="primary"
                  size="small"
                  icon={<MapOutlined />}
                  style={{ background: '#FF6B6B', border: 'none' }}
                >
                  查看地图
                </Button>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3].map((i) => (
            <Col key={i} xs={24}>
              <Card style={{ borderRadius: 16, border: 'none' }}>
                <Skeleton active paragraph={{ rows: 6 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : shelters.length === 0 ? (
        <Empty
          description="暂无符合条件的救助站"
          style={{ padding: 80 }}
        >
          <Button
            type="primary"
            onClick={() => {
              setKeyword('')
              setSortBy('distance')
            }}
          >
            重置筛选条件
          </Button>
        </Empty>
      ) : (
        <List
          grid={{ gutter: 16, xs: 1, sm: 1, md: 1, lg: 1, xl: 1, xxl: 1 }}
          dataSource={shelters}
          renderItem={(shelter) => (
            <List.Item>
              <Card
                hoverable
                className="pet-card"
                style={{ borderRadius: 16, border: 'none' }}
              >
                <Row gutter={[24, 16]}>
                  <Col xs={24} md={8}>
                    <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden' }}>
                      <img
                        src={shelter.images[0] || 'https://loremflickr.com/800/400/animal,shelter'}
                        alt={shelter.name}
                        style={{
                          width: '100%',
                          height: 200,
                          objectFit: 'cover'
                        }}
                      />
                      <Tag
                        color="green"
                        style={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          fontSize: 14,
                          padding: '4px 12px'
                        }}
                      >
                        <EnvironmentOutlined style={{ marginRight: 4 }} />
                        {formatDistance(shelter.distance)}
                      </Tag>
                    </div>
                  </Col>
                  <Col xs={24} md={16}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <Title level={3} style={{ margin: 0 }}>
                          {shelter.name}
                        </Title>
                        <div style={{ marginTop: 8 }}>
                          <Tag color={shelter.status === ShelterStatus.ACTIVE ? 'success' : 'default'}>
                            {ShelterStatusLabel[shelter.status]}
                          </Tag>
                        </div>
                      </div>
                    </div>

                    <Paragraph
                      style={{
                        color: '#595959',
                        lineHeight: 1.6,
                        marginBottom: 16,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {shelter.description}
                    </Paragraph>

                    <Row gutter={[16, 8]} style={{ marginBottom: 16 }}>
                      <Col xs={24} sm={12}>
                        <Space>
                          <EnvironmentOutlined style={{ color: '#FF6B6B' }} />
                          <Text type="secondary">{shelter.address}</Text>
                        </Space>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Space>
                          <PhoneOutlined style={{ color: '#4ECDC4' }} />
                          <Text type="secondary">{shelter.contactPhone}</Text>
                        </Space>
                      </Col>
                      {shelter.contactEmail && (
                        <Col xs={24}>
                          <Space>
                            <MailOutlined style={{ color: '#FFE66D' }} />
                            <Text type="secondary">{shelter.contactEmail}</Text>
                          </Space>
                        </Col>
                      )}
                    </Row>

                    <Divider style={{ margin: '12px 0' }} />

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                      <Button
                        icon={<EyeOutlined />}
                        onClick={() => navigate('/pets')}
                      >
                        查看该救助站宠物
                      </Button>
                      <Button
                        type="primary"
                        icon={<HeartOutlined />}
                        onClick={() => navigate('/adoption')}
                      >
                        申请领养
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Card>
            </List.Item>
          )}
        />
      )}
    </div>
  )
}
