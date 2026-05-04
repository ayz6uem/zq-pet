import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Select,
  Slider,
  Switch,
  Empty,
  Skeleton,
  Input,
  Space,
  Drawer,
  FilterOutlined,
  SortAscendingOutlined,
  ReloadOutlined
} from 'antd'
import {
  PawOutlined,
  SearchOutlined,
  FilterOutlined as FilterIcon
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  Species,
  Gender,
  HealthStatus,
  Personality,
  PetStatus,
  PetResponseDTO,
  PetQueryDTO,
  SpeciesLabel,
  GenderLabel,
  HealthStatusLabel,
  PersonalityLabel,
  PetStatusLabel
} from '@/types'

const { Title, Text } = Typography
const { Option } = Select

interface FilterState {
  keyword?: string
  species?: Species
  gender?: Gender
  minAgeMonths?: number
  maxAgeMonths?: number
  isNeutered?: boolean
  isVaccinated?: boolean
  healthStatus?: HealthStatus
  personality?: Personality
}

const mockPets: PetResponseDTO[] = [
  {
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
    images: ['https://loremflickr.com/400/300/cat,kitten'],
    mainImage: 'https://loremflickr.com/400/300/cat,kitten',
    description: '一只非常可爱的橘猫，性格温和，喜欢与人亲近。',
    rescueStory: '在小区流浪时被救助站发现，当时身体较瘦，现在已经健康恢复。',
    status: PetStatus.AVAILABLE,
    shelterId: 1,
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 2,
    name: '旺财',
    species: Species.DOG,
    breed: '金毛',
    gender: Gender.MALE,
    ageMonths: 24,
    ageDescription: '2岁',
    weight: 28,
    color: '金色',
    isNeutered: true,
    isVaccinated: true,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.ENERGETIC,
    images: ['https://loremflickr.com/400/300/dog,golden'],
    mainImage: 'https://loremflickr.com/400/300/dog,golden',
    description: '活泼开朗的金毛，喜欢户外活动，对人友善。',
    rescueStory: '主人搬家无法继续饲养，送往救助站。',
    status: PetStatus.AVAILABLE,
    shelterId: 1,
    createdAt: '2024-01-20T10:00:00Z'
  },
  {
    id: 3,
    name: '花花',
    species: Species.CAT,
    breed: '英短',
    gender: Gender.FEMALE,
    ageMonths: 6,
    ageDescription: '6个月',
    weight: 2.5,
    color: '蓝白',
    isNeutered: false,
    isVaccinated: true,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.CALM,
    images: ['https://loremflickr.com/400/300/cat,cute'],
    mainImage: 'https://loremflickr.com/400/300/cat,cute',
    description: '安静温顺的小英短，喜欢晒太阳。',
    rescueStory: '在宠物店被弃养，救助站接收。',
    status: PetStatus.AVAILABLE,
    shelterId: 2,
    createdAt: '2024-02-01T10:00:00Z'
  },
  {
    id: 4,
    name: '小黑',
    species: Species.DOG,
    breed: '柯基',
    gender: Gender.MALE,
    ageMonths: 12,
    ageDescription: '1岁',
    weight: 12,
    color: '三色',
    isNeutered: true,
    isVaccinated: true,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.PLAYFUL,
    images: ['https://loremflickr.com/400/300/dog,puppy'],
    mainImage: 'https://loremflickr.com/400/300/dog,puppy',
    description: '可爱的小柯基，喜欢玩球，性格活泼。',
    rescueStory: '主人工作繁忙无法照顾，送往救助站。',
    status: PetStatus.AVAILABLE,
    shelterId: 2,
    createdAt: '2024-02-10T10:00:00Z'
  },
  {
    id: 5,
    name: '团团',
    species: Species.RABBIT,
    breed: '垂耳兔',
    gender: Gender.FEMALE,
    ageMonths: 3,
    ageDescription: '3个月',
    weight: 1.5,
    color: '灰色',
    isNeutered: false,
    isVaccinated: true,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.SHY,
    images: ['https://loremflickr.com/400/300/rabbit,cute'],
    mainImage: 'https://loremflickr.com/400/300/rabbit,cute',
    description: '胆小可爱的垂耳兔，喜欢吃胡萝卜。',
    rescueStory: '学生毕业无法饲养，送往救助站。',
    status: PetStatus.AVAILABLE,
    shelterId: 1,
    createdAt: '2024-02-15T10:00:00Z'
  },
  {
    id: 6,
    name: '豆豆',
    species: Species.HAMSTER,
    breed: '金丝熊',
    gender: Gender.MALE,
    ageMonths: 2,
    ageDescription: '2个月',
    weight: 0.1,
    color: '金黄色',
    isNeutered: false,
    isVaccinated: false,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.FRIENDLY,
    images: ['https://loremflickr.com/400/300/hamster,cute'],
    mainImage: 'https://loremflickr.com/400/300/hamster,cute',
    description: '可爱的小仓鼠，容易上手。',
    rescueStory: '家中宠物过多，送往救助站。',
    status: PetStatus.AVAILABLE,
    shelterId: 3,
    createdAt: '2024-02-20T10:00:00Z'
  }
]

export default function PetListPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [pets, setPets] = useState<PetResponseDTO[]>([])
  const [filters, setFilters] = useState<FilterState>({})
  const [filterDrawerVisible, setFilterDrawerVisible] = useState(false)
  const [sortBy, setSortBy] = useState<string>('newest')

  useEffect(() => {
    const timer = setTimeout(() => {
      let filteredPets = [...mockPets]

      if (filters.species) {
        filteredPets = filteredPets.filter(p => p.species === filters.species)
      }
      if (filters.gender) {
        filteredPets = filteredPets.filter(p => p.gender === filters.gender)
      }
      if (filters.healthStatus) {
        filteredPets = filteredPets.filter(p => p.healthStatus === filters.healthStatus)
      }
      if (filters.personality) {
        filteredPets = filteredPets.filter(p => p.personality === filters.personality)
      }
      if (filters.isNeutered !== undefined) {
        filteredPets = filteredPets.filter(p => p.isNeutered === filters.isNeutered)
      }
      if (filters.isVaccinated !== undefined) {
        filteredPets = filteredPets.filter(p => p.isVaccinated === filters.isVaccinated)
      }
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase()
        filteredPets = filteredPets.filter(p =>
          p.name.toLowerCase().includes(keyword) ||
          p.breed.toLowerCase().includes(keyword)
        )
      }

      if (sortBy === 'ageAsc') {
        filteredPets.sort((a, b) => a.ageMonths - b.ageMonths)
      } else if (sortBy === 'ageDesc') {
        filteredPets.sort((a, b) => b.ageMonths - a.ageMonths)
      } else {
        filteredPets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }

      setPets(filteredPets)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [filters, sortBy])

  const handlePetClick = (petId: number) => {
    navigate(`/pets/${petId}`)
  }

  const getStatusTag = (status: PetStatus) => {
    let color = 'success'
    if (status === PetStatus.RESERVED) color = 'warning'
    if (status === PetStatus.ADOPTED) color = 'processing'
    if (status === PetStatus.IN_TREATMENT) color = 'error'

    return <Tag color={color}>{PetStatusLabel[status]}</Tag>
  }

  const resetFilters = () => {
    setFilters({})
    setFilterDrawerVisible(false)
  }

  return (
    <div className="animate-fade-in">
      <div
        style={{
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
          borderRadius: 16,
          padding: '24px',
          marginBottom: 24
        }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2} style={{ color: 'white', margin: 0 }}>
              <PawOutlined style={{ marginRight: 8 }} />
              宠物列表
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 8, display: 'block' }}>
              为每一只可爱的生命找到温暖的家
            </Text>
          </Col>
          <Col>
            <Space>
              <Input
                placeholder="搜索宠物名字或品种..."
                prefix={<SearchOutlined />}
                style={{ width: 280 }}
                value={filters.keyword}
                onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                allowClear
              />
              <Button
                icon={<FilterIcon />}
                onClick={() => setFilterDrawerVisible(true)}
              >
                筛选
              </Button>
              <Select
                value={sortBy}
                onChange={setSortBy}
                style={{ width: 140 }}
                suffixIcon={<SortAscendingOutlined />}
              >
                <Option value="newest">最新发布</Option>
                <Option value="ageAsc">年龄从大到小</Option>
                <Option value="ageDesc">年龄从小到大</Option>
              </Select>
            </Space>
          </Col>
        </Row>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Text type="secondary">
          共找到 <Text strong style={{ color: '#FF6B6B' }}>{pets.length}</Text> 只宠物
        </Text>
      </div>

      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Col key={i} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                style={{ borderRadius: 16, border: 'none' }}
                cover={
                  <Skeleton.Image
                    style={{ height: 200, width: '100%', borderRadius: '16px 16px 0 0' }}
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
            <Col key={pet.id} xs={24} sm={12} md={8} lg={6}>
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
                      {GenderLabel[pet.gender]}
                    </Tag>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary" style={{ marginRight: 8 }}>
                      {SpeciesLabel[pet.species]}
                    </Text>
                    <Text type="secondary">{pet.breed}</Text>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary" style={{ marginRight: 16 }}>
                      {pet.ageDescription}
                    </Text>
                    <Text type="secondary">{pet.weight}kg</Text>
                  </div>

                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <Tag color="pink">{PersonalityLabel[pet.personality]}</Tag>
                    {pet.isNeutered && <Tag color="green">已绝育</Tag>}
                    {pet.isVaccinated && <Tag color="blue">已免疫</Tag>}
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Empty
          description="暂无符合条件的宠物"
          style={{ padding: 80 }}
        >
          <Button icon={<ReloadOutlined />} onClick={resetFilters}>
            重置筛选条件
          </Button>
        </Empty>
      )}

      <Drawer
        title="筛选条件"
        placement="right"
        onClose={() => setFilterDrawerVisible(false)}
        open={filterDrawerVisible}
        width={360}
        footer={
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={resetFilters}>重置</Button>
            <Button type="primary" onClick={() => setFilterDrawerVisible(false)}>
              确定
            </Button>
          </div>
        }
      >
        <div style={{ padding: '8px 0' }}>
          <Title level={5} style={{ marginBottom: 16 }}>物种</Title>
          <Select
            style={{ width: '100%', marginBottom: 24 }}
            placeholder="请选择物种"
            value={filters.species}
            onChange={(value) => setFilters({ ...filters, species: value })}
            allowClear
          >
            {Object.values(Species).map((species) => (
              <Option key={species} value={species}>
                {SpeciesLabel[species]}
              </Option>
            ))}
          </Select>

          <Title level={5} style={{ marginBottom: 16 }}>性别</Title>
          <Select
            style={{ width: '100%', marginBottom: 24 }}
            placeholder="请选择性别"
            value={filters.gender}
            onChange={(value) => setFilters({ ...filters, gender: value })}
            allowClear
          >
            {Object.values(Gender).map((gender) => (
              <Option key={gender} value={gender}>
                {GenderLabel[gender]}
              </Option>
            ))}
          </Select>

          <Title level={5} style={{ marginBottom: 16 }}>健康状态</Title>
          <Select
            style={{ width: '100%', marginBottom: 24 }}
            placeholder="请选择健康状态"
            value={filters.healthStatus}
            onChange={(value) => setFilters({ ...filters, healthStatus: value })}
            allowClear
          >
            {Object.values(HealthStatus).map((status) => (
              <Option key={status} value={status}>
                {HealthStatusLabel[status]}
              </Option>
            ))}
          </Select>

          <Title level={5} style={{ marginBottom: 16 }}>性格</Title>
          <Select
            style={{ width: '100%', marginBottom: 24 }}
            placeholder="请选择性格"
            value={filters.personality}
            onChange={(value) => setFilters({ ...filters, personality: value })}
            allowClear
          >
            {Object.values(Personality).map((p) => (
              <Option key={p} value={p}>
                {PersonalityLabel[p]}
              </Option>
            ))}
          </Select>

          <Title level={5} style={{ marginBottom: 16 }}>其他条件</Title>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text>已绝育</Text>
              <Switch
                checked={filters.isNeutered}
                onChange={(checked) => setFilters({ ...filters, isNeutered: checked })}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text>已免疫</Text>
              <Switch
                checked={filters.isVaccinated}
                onChange={(checked) => setFilters({ ...filters, isVaccinated: checked })}
              />
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  )
}
