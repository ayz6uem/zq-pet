import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Statistic,
  Empty,
  Skeleton,
  Carousel
} from 'antd'
import {
  PawOutlined,
  HeartOutlined,
  TeamOutlined,
  StarOutlined,
  RightOutlined,
  SearchOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { PetStatusLabel, PersonalityLabel, GenderLabel, SpeciesLabel } from '@/types'
import Slider from 'react-slick'

const { Title, Text } = Typography

interface Pet {
  id: number
  name: string
  species: string
  breed: string
  gender: string
  ageDescription: string
  personality: string
  mainImage: string
  status: string
}

const mockRecommendedPets: Pet[] = [
  {
    id: 1,
    name: '小白',
    species: 'CAT',
    breed: '橘猫',
    gender: 'MALE',
    ageDescription: '1岁',
    personality: 'FRIENDLY',
    mainImage: 'https://loremflickr.com/400/300/cat,kitten',
    status: 'AVAILABLE'
  },
  {
    id: 2,
    name: '旺财',
    species: 'DOG',
    breed: '金毛',
    gender: 'MALE',
    ageDescription: '2岁',
    personality: 'ENERGETIC',
    mainImage: 'https://loremflickr.com/400/300/dog,golden',
    status: 'AVAILABLE'
  },
  {
    id: 3,
    name: '花花',
    species: 'CAT',
    breed: '英短',
    gender: 'FEMALE',
    ageDescription: '6个月',
    personality: 'CALM',
    mainImage: 'https://loremflickr.com/400/300/cat,cute',
    status: 'AVAILABLE'
  },
  {
    id: 4,
    name: '小黑',
    species: 'DOG',
    breed: '柯基',
    gender: 'MALE',
    ageDescription: '1岁',
    personality: 'PLAYFUL',
    mainImage: 'https://loremflickr.com/400/300/dog,puppy',
    status: 'AVAILABLE'
  },
  {
    id: 5,
    name: '团团',
    species: 'RABBIT',
    breed: '垂耳兔',
    gender: 'FEMALE',
    ageDescription: '3个月',
    personality: 'SHY',
    mainImage: 'https://loremflickr.com/400/300/rabbit,cute',
    status: 'AVAILABLE'
  },
  {
    id: 6,
    name: '豆豆',
    species: 'HAMSTER',
    breed: '金丝熊',
    gender: 'MALE',
    ageDescription: '2个月',
    personality: 'FRIENDLY',
    mainImage: 'https://loremflickr.com/400/300/hamster,cute',
    status: 'AVAILABLE'
  }
]

const carouselSettings = {
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3000,
  arrows: false
}

export default function HomePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [pets, setPets] = useState<Pet[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setPets(mockRecommendedPets)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const handlePetClick = (petId: number) => {
    navigate(`/pets/${petId}`)
  }

  const getStatusTag = (status: string) => {
    const statusLabel = (PetStatusLabel as Record<string, string>)[status] || status
    let className = 'status-badge '

    switch (status) {
      case 'AVAILABLE':
        className += 'status-available'
        break
      case 'RESERVED':
        className += 'status-reserved'
        break
      case 'ADOPTED':
        className += 'status-adopted'
        break
    }

    return <span className={className}>{statusLabel}</span>
  }

  return (
    <div>
      <div
        style={{
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 50%, #4ECDC4 100%)',
          borderRadius: 24,
          padding: '48px',
          marginBottom: 32,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -50,
            bottom: -50,
            fontSize: 200,
            opacity: 0.1
          }}
        >
          <PawOutlined />
        </div>

        <Row align="middle" gutter={32}>
          <Col xs={24} md={12}>
            <Title
              level={1}
              style={{
                color: 'white',
                marginBottom: 16,
                textShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              用爱温暖每一个生命
            </Title>
            <Text
              style={{
                color: 'white',
                fontSize: 18,
                display: 'block',
                marginBottom: 32,
                textShadow: '0 1px 4px rgba(0,0,0,0.1)'
              }}
            >
              每一只宠物都值得一个温暖的家。加入我们，用你的爱改变它们的命运。
            </Text>
            <div style={{ display: 'flex', gap: 16 }}>
              <Button
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                onClick={() => navigate('/pets')}
                style={{
                  height: 48,
                  paddingLeft: 32,
                  paddingRight: 32,
                  fontSize: 16,
                  fontWeight: 500
                }}
              >
                浏览宠物
              </Button>
              <Button
                size="large"
                icon={<HeartOutlined />}
                onClick={() => navigate('/adoption')}
                style={{
                  height: 48,
                  paddingLeft: 32,
                  paddingRight: 32,
                  fontSize: 16,
                  fontWeight: 500,
                  background: 'rgba(255,255,255,0.3)',
                  border: 'none',
                  color: 'white'
                }}
              >
                智能匹配
              </Button>
            </div>
          </Col>

          <Col xs={24} md={12}>
            <div
              style={{
                background: 'rgba(255,255,255,0.95)',
                borderRadius: 20,
                padding: 24,
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
            >
              <Slider {...carouselSettings}>
                {mockRecommendedPets.slice(0, 3).map((pet) => (
                  <div key={pet.id} style={{ cursor: 'pointer' }} onClick={() => handlePetClick(pet.id)}>
                    <img
                      src={pet.mainImage}
                      alt={pet.name}
                      style={{
                        width: '100%',
                        height: 280,
                        objectFit: 'cover',
                        borderRadius: 16
                      }}
                    />
                    <div style={{ marginTop: 16, textAlign: 'center' }}>
                      <Text strong style={{ fontSize: 18 }}>
                        {pet.name}
                      </Text>
                      <Tag color="pink" style={{ marginLeft: 8 }}>
                        {(SpeciesLabel as Record<string, string>)[pet.species]}
                      </Tag>
                    </div>
                  </div>
                ))}
              </Slider>
            </div>
          </Col>
        </Row>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
              border: 'none'
            }}
            onClick={() => navigate('/pets')}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>待领养宠物</Text>}
              value={128}
              suffix="只"
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              prefix={<PawOutlined style={{ color: 'white' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)',
              border: 'none'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>已成功领养</Text>}
              value={1024}
              suffix="只"
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              prefix={<HeartOutlined style={{ color: 'white' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              background: 'linear-gradient(135deg, #FFE66D 0%, #FFA96B 100%)',
              border: 'none'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>合作救助站</Text>}
              value={32}
              suffix="家"
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              prefix={<TeamOutlined style={{ color: 'white' }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card
            hoverable
            style={{
              borderRadius: 16,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>爱心用户</Text>}
              value={5120}
              suffix="人"
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
              prefix={<StarOutlined style={{ color: 'white' }} />}
            />
          </Card>
        </Col>
      </Row>

      <div style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              <PawOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
              推荐宠物
            </Title>
          </Col>
          <Col>
            <Button type="text" onClick={() => navigate('/pets')}>
              查看更多 <RightOutlined />
            </Button>
          </Col>
        </Row>
      </div>

      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Col key={i} xs={24} sm={12} md={8}>
              <Card
                hoverable
                style={{ borderRadius: 16 }}
                cover={
                  <Skeleton.Image
                    style={{ height: 200, width: '100%' }}
                    active
                  />
                }
              >
                <Skeleton active paragraph={{ rows: 3 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : pets.length > 0 ? (
        <Row gutter={[16, 16]}>
          {pets.map((pet) => (
            <Col key={pet.id} xs={24} sm={12} md={8}>
              <Card
                hoverable
                className="pet-card"
                style={{ borderRadius: 16, border: 'none' }}
                onClick={() => handlePetClick(pet.id)}
                cover={
                  <div style={{ position: 'relative', height: 200, overflow: 'hidden', borderRadius: '16px 16px 0 0' }}>
                    <img
                      alt={pet.name}
                      src={pet.mainImage}
                      className="pet-card-image"
                      style={{
                        width: '100%',
                        height: 200,
                        objectFit: 'cover'
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12
                      }}
                    >
                      {getStatusTag(pet.status)}
                    </div>
                  </div>
                }
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Text strong style={{ fontSize: 18 }}>
                      {pet.name}
                    </Text>
                    <Tag color="blue">
                      {(GenderLabel as Record<string, string>)[pet.gender]}
                    </Tag>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary" style={{ marginRight: 8 }}>
                      {(SpeciesLabel as Record<string, string>)[pet.species]}
                    </Text>
                    <Text type="secondary">{pet.breed}</Text>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      {pet.ageDescription}
                    </Text>
                  </div>

                  <Tag color="pink">
                    {(PersonalityLabel as Record<string, string>)[pet.personality]}
                  </Tag>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="暂无推荐宠物" />
      )}

      <div
        style={{
          marginTop: 48,
          background: 'white',
          borderRadius: 24,
          padding: '48px',
          textAlign: 'center'
        }}
      >
        <Title level={2} style={{ marginBottom: 32 }}>
          为什么选择我们？
        </Title>
        <Row gutter={[32, 32]}>
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center' }}>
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
                <PawOutlined style={{ fontSize: 36, color: 'white' }} />
              </div>
              <Title level={4}>专业匹配</Title>
              <Text type="secondary">
                基于智能算法，为您推荐最匹配的宠物伴侣
              </Text>
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}
              >
                <TeamOutlined style={{ fontSize: 36, color: 'white' }} />
              </div>
              <Title level={4}>可靠救助</Title>
              <Text type="secondary">
                所有救助站均经过严格审核，确保宠物来源可靠
              </Text>
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FFE66D 0%, #FFA96B 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}
              >
                <CalendarOutlined style={{ fontSize: 36, color: 'white' }} />
              </div>
              <Title level={4}>持续回访</Title>
              <Text type="secondary">
                领养后持续跟踪回访，确保宠物适应新家
              </Text>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  )
}
