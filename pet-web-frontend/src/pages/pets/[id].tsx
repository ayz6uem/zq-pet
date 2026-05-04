import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Descriptions,
  Divider,
  Modal,
  message,
  Empty,
  Skeleton,
  Space,
  Carousel,
  Timeline
} from 'antd'
import {
  ArrowLeftOutlined,
  HeartOutlined,
  ShareAltOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  HomeOutlined
} from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Species,
  Gender,
  HealthStatus,
  Personality,
  PetStatus,
  PetResponseDTO,
  SpeciesLabel,
  GenderLabel,
  HealthStatusLabel,
  PersonalityLabel,
  PetStatusLabel,
  AdopterProfileStatus
} from '@/types'
import { useUserStore, selectIsAuthenticated, selectCurrentUser } from '@/store/userStore'

const { Title, Text, Paragraph } = Typography
const { confirm } = Modal

const mockPet: PetResponseDTO = {
  id: 1,
  name: '小白',
  species: Species.CAT,
  breed: '橘猫',
  gender: Gender.MALE,
  ageMonths: 12,
  ageDescription: '1岁',
  weight: 5,
  color: '橘白',
  isNeutered: true,
  isVaccinated: true,
  healthStatus: HealthStatus.HEALTHY,
  personality: Personality.FRIENDLY,
  images: [
    'https://loremflickr.com/800/600/cat,kitten',
    'https://loremflickr.com/800/600/cat,orange',
    'https://loremflickr.com/800/600/cat,cute'
  ],
  mainImage: 'https://loremflickr.com/800/600/cat,kitten',
  description: '一只非常可爱的橘猫，性格温和，喜欢与人亲近。他会在你工作的时候安静地趴在旁边，是非常好的陪伴宠物。',
  rescueStory: '在小区流浪时被救助站发现，当时身体较瘦，身上有一些跳蚤。经过救助站的悉心照料，现在已经完全健康恢复，性格也变得非常开朗。',
  status: PetStatus.AVAILABLE,
  shelterId: 1,
  shelter: {
    id: 1,
    name: '阳光救助站',
    address: '北京市朝阳区幸福路123号',
    contactName: '张女士',
    contactPhone: '13800138000',
    contactEmail: 'contact@sunshine-shelter.com',
    description: '一家致力于救助流浪动物的非营利组织',
    images: ['https://loremflickr.com/400/300/animal,shelter'],
    status: 'ACTIVE'
  },
  createdAt: '2024-01-15T10:00:00Z'
}

export default function PetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [pet, setPet] = useState<PetResponseDTO | null>(null)
  const [isAdopterVerified, setIsAdopterVerified] = useState(true)
  const [applicationModalVisible, setApplicationModalVisible] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)

  const isAuthenticated = useUserStore(selectIsAuthenticated)
  const user = useUserStore(selectCurrentUser)

  useEffect(() => {
    const timer = setTimeout(() => {
      setPet({ ...mockPet, id: Number(id) || 1 })
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [id])

  const handleAdopt = () => {
    if (!isAuthenticated) {
      message.warning('请先登录')
      navigate('/login')
      return
    }

    if (!isAdopterVerified) {
      message.warning('请先完成领养人认证')
      navigate('/adoption')
      return
    }

    confirm({
      title: '确认领养申请',
      icon: <HeartOutlined />,
      content: `您确定要申请领养 ${pet?.name} 吗？提交申请后，救助站工作人员会与您联系。`,
      okText: '确认申请',
      cancelText: '取消',
      onOk() {
        return new Promise((resolve) => {
          setTimeout(() => {
            message.success('领养申请已提交，请等待审核')
            setApplicationModalVisible(false)
            resolve(true)
          }, 1000)
        })
      }
    })
  }

  const getStatusTag = (status: PetStatus) => {
    let color = 'success'
    if (status === PetStatus.RESERVED) color = 'warning'
    if (status === PetStatus.ADOPTED) color = 'processing'
    if (status === PetStatus.IN_TREATMENT) color = 'error'

    return <Tag color={color} style={{ fontSize: 16, padding: '4px 12px' }}>
      {PetStatusLabel[status]}
    </Tag>
  }

  const getHealthStatusIcon = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.HEALTHY:
        return <CheckCircleOutlined style={{ color: '#52C41A' }} />
      case HealthStatus.RECOVERING:
        return <InfoCircleOutlined style={{ color: '#1890FF' }} />
      case HealthStatus.SPECIAL_NEEDS:
        return <ExclamationCircleOutlined style={{ color: '#FAAD14' }} />
    }
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <Skeleton active paragraph={{ rows: 15 }} />
      </div>
    )
  }

  if (!pet) {
    return (
      <div style={{ padding: 80, textAlign: 'center' }}>
        <Empty description="宠物不存在" />
        <Button onClick={() => navigate('/pets')} style={{ marginTop: 16 }}>
          返回宠物列表
        </Button>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/pets')}
        style={{ marginBottom: 16, fontSize: 14 }}
      >
        返回宠物列表
      </Button>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card
            style={{ borderRadius: 16, border: 'none', marginBottom: 24 }}
          >
            <Carousel
              dotPosition="bottom"
              beforeChange={(from, to) => setCurrentSlide(to)}
              style={{ borderRadius: 12, overflow: 'hidden' }}
            >
              {pet.images.map((image, index) => (
                <div key={index}>
                  <img
                    src={image}
                    alt={`${pet.name} ${index + 1}`}
                    style={{
                      width: '100%',
                      height: 500,
                      objectFit: 'cover',
                      borderRadius: 12
                    }}
                  />
                </div>
              ))}
            </Carousel>
            <div style={{ textAlign: 'center', marginTop: 12, color: '#8C8C8C' }}>
              {currentSlide + 1} / {pet.images.length}
            </div>
          </Card>

          <Card
            title={
              <span>
                <InfoCircleOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                详细介绍
              </span>
            }
            style={{ borderRadius: 16, border: 'none', marginBottom: 24 }}
          >
            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 12 }}>关于 {pet.name}</Title>
              <Paragraph style={{ fontSize: 15, lineHeight: 1.8, color: '#595959' }}>
                {pet.description}
              </Paragraph>
            </div>

            <Divider />

            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 12 }}>
                <HeartOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                救助故事
              </Title>
              <Paragraph style={{ fontSize: 15, lineHeight: 1.8, color: '#595959' }}>
                {pet.rescueStory}
              </Paragraph>
            </div>
          </Card>

          {pet.shelter && (
            <Card
              title={
                <span>
                  <HomeOutlined style={{ color: '#4ECDC4', marginRight: 8 }} />
                  所在救助站
                </span>
              }
              style={{ borderRadius: 16, border: 'none' }}
            >
              <Row gutter={16} align="middle">
                <Col xs={24} sm={8}>
                  <img
                    src={pet.shelter.images[0] || 'https://loremflickr.com/400/300/animal,shelter'}
                    alt={pet.shelter.name}
                    style={{
                      width: '100%',
                      height: 120,
                      objectFit: 'cover',
                      borderRadius: 8
                    }}
                  />
                </Col>
                <Col xs={24} sm={16}>
                  <Title level={4} style={{ marginBottom: 8 }}>{pet.shelter.name}</Title>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>
                    {pet.shelter.address}
                  </Text>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>
                    联系人：{pet.shelter.contactName}
                  </Text>
                  <Text type="secondary" style={{ display: 'block' }}>
                    联系电话：{pet.shelter.contactPhone}
                  </Text>
                </Col>
              </Row>
            </Card>
          )}
        </Col>

        <Col xs={24} lg={10}>
          <Card
            style={{ borderRadius: 16, border: 'none', position: 'sticky', top: 88 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <Title level={2} style={{ margin: 0, color: '#262626' }}>
                  {pet.name}
                </Title>
                <div style={{ marginTop: 8 }}>
                  <Tag color="blue">{SpeciesLabel[pet.species]}</Tag>
                  <Tag color="purple">{pet.breed}</Tag>
                </div>
              </div>
              <div>
                {getStatusTag(pet.status)}
              </div>
            </div>

            <Divider />

            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 16 }}>基本信息</Title>
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="性别">
                  {GenderLabel[pet.gender]}
                </Descriptions.Item>
                <Descriptions.Item label="年龄">
                  {pet.ageDescription}
                </Descriptions.Item>
                <Descriptions.Item label="体重">
                  {pet.weight} kg
                </Descriptions.Item>
                <Descriptions.Item label="毛色">
                  {pet.color}
                </Descriptions.Item>
                <Descriptions.Item label="性格">
                  <Tag color="pink">{PersonalityLabel[pet.personality]}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="健康状态">
                  <Space>
                    {getHealthStatusIcon(pet.healthStatus)}
                    {HealthStatusLabel[pet.healthStatus]}
                  </Space>
                </Descriptions.Item>
              </Descriptions>
            </div>

            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 16 }}>健康信息</Title>
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Card
                    size="small"
                    style={{
                      textAlign: 'center',
                      borderRadius: 12,
                      background: pet.isNeutered ? '#F6FFED' : '#FFF2F0',
                      border: 'none'
                    }}
                  >
                    <CheckCircleOutlined
                      style={{
                        fontSize: 24,
                        color: pet.isNeutered ? '#52C41A' : '#FF4D4F',
                        marginBottom: 8
                      }}
                    />
                    <div style={{ color: pet.isNeutered ? '#52C41A' : '#FF4D4F', fontWeight: 500 }}>
                      {pet.isNeutered ? '已绝育' : '未绝育'}
                    </div>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card
                    size="small"
                    style={{
                      textAlign: 'center',
                      borderRadius: 12,
                      background: pet.isVaccinated ? '#F6FFED' : '#FFF2F0',
                      border: 'none'
                    }}
                  >
                    <CheckCircleOutlined
                      style={{
                        fontSize: 24,
                        color: pet.isVaccinated ? '#52C41A' : '#FF4D4F',
                        marginBottom: 8
                      }}
                    />
                    <div style={{ color: pet.isVaccinated ? '#52C41A' : '#FF4D4F', fontWeight: 500 }}>
                      {pet.isVaccinated ? '已免疫' : '未免疫'}
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>

            <Divider />

            <div style={{ marginBottom: 16 }}>
              {pet.status === PetStatus.AVAILABLE ? (
                <div style={{ marginBottom: 12 }}>
                  {!isAuthenticated ? (
                    <Text type="warning" style={{ display: 'block', marginBottom: 12 }}>
                      请先登录后再申请领养
                    </Text>
                  ) : !isAdopterVerified ? (
                    <Text type="warning" style={{ display: 'block', marginBottom: 12 }}>
                      请先完成领养人认证后再申请
                    </Text>
                  ) : null}
                  <Button
                    type="primary"
                    size="large"
                    icon={<HeartOutlined />}
                    block
                    onClick={handleAdopt}
                    disabled={pet.status !== PetStatus.AVAILABLE}
                    style={{
                      height: 48,
                      fontSize: 16,
                      fontWeight: 500
                    }}
                  >
                    申请领养
                  </Button>
                </div>
              ) : (
                <Card
                  style={{
                    borderRadius: 12,
                    background: '#FFFBE6',
                    border: 'none',
                    textAlign: 'center'
                  }}
                >
                  <Text type="warning" style={{ fontSize: 14 }}>
                    {pet.status === PetStatus.RESERVED
                      ? '该宠物已被预约，暂时无法申请领养'
                      : pet.status === PetStatus.ADOPTED
                        ? '该宠物已被领养，暂时无法申请领养'
                        : '该宠物正在治疗中，暂时无法申请领养'}
                  </Text>
                </Card>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  icon={<HeartOutlined />}
                  block
                  style={{ height: 40 }}
                >
                  收藏
                </Button>
                <Button
                  icon={<ShareAltOutlined />}
                  block
                  style={{ height: 40 }}
                >
                  分享
                </Button>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
