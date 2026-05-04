import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Select,
  Input,
  Radio,
  Switch,
  Steps,
  Form,
  InputNumber,
  message,
  Alert,
  Result,
  Empty,
  Skeleton,
  Space,
  Divider,
  Progress,
  Descriptions
} from 'antd'
import {
  UserOutlined,
  HomeOutlined,
  TrophyOutlined,
  HeartOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  EyeOutlined,
  PawOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  HousingType,
  ExperienceLevel,
  AdopterProfileStatus,
  MatchingLevel,
  PetResponseDTO,
  MatchingResultDTO,
  AdopterProfileCreateDTO,
  AdopterProfileResponseDTO,
  HousingTypeLabel,
  ExperienceLevelLabel,
  AdopterProfileStatusLabel,
  MatchingLevelLabel,
  SpeciesLabel,
  GenderLabel,
  PersonalityLabel,
  HealthStatusLabel
} from '@/types'
import { useUserStore, selectIsAuthenticated, selectCurrentUser } from '@/store/userStore'

const { Title, Text, Paragraph } = Typography
const { Step } = Steps
const { Option } = Select
const { TextArea } = Input

interface ProfileFormValues {
  name: string
  phone: string
  email: string
  idCard: string
  address: string
  housingType: HousingType
  hasOtherPets: boolean
  otherPetDescription?: string
  hasChildren: boolean
  childrenAgeRange?: string
  dailySchedule?: string
  experienceLevel: ExperienceLevel
  adoptionMotivation?: string
}

const mockMatchingPets: MatchingResultDTO[] = [
  {
    petId: 1,
    petName: '小白',
    petMainImage: 'https://loremflickr.com/400/300/cat,kitten',
    species: 'CAT' as any,
    breed: '橘猫',
    gender: 'MALE' as any,
    ageDescription: '1岁',
    personality: 'FRIENDLY' as any,
    healthStatus: 'HEALTHY' as any,
    score: 92,
    matchingLevel: MatchingLevel.HIGH,
    factors: [
      { name: '住房类型', description: '独栋房屋适合养宠', score: 25, weight: 25, isMatched: true },
      { name: '养宠经验', description: '经验丰富', score: 20, weight: 20, isMatched: true },
      { name: '是否有小孩', description: '家中无小孩，对宠物更安全', score: 15, weight: 15, isMatched: true },
      { name: '是否有其他宠物', description: '无其他宠物，减少竞争压力', score: 15, weight: 15, isMatched: true },
      { name: '作息时间', description: '朝九晚五，有时间陪伴', score: 10, weight: 10, isMatched: true },
      { name: '宠物特殊需求', description: '宠物无特殊需求', score: 7, weight: 15, isMatched: true }
    ],
    shelterName: '阳光救助站'
  },
  {
    petId: 2,
    petName: '旺财',
    petMainImage: 'https://loremflickr.com/400/300/dog,golden',
    species: 'DOG' as any,
    breed: '金毛',
    gender: 'MALE' as any,
    ageDescription: '2岁',
    personality: 'ENERGETIC' as any,
    healthStatus: 'HEALTHY' as any,
    score: 78,
    matchingLevel: MatchingLevel.MEDIUM,
    factors: [
      { name: '住房类型', description: '公寓空间适中', score: 20, weight: 25, isMatched: true },
      { name: '养宠经验', description: '经验丰富', score: 20, weight: 20, isMatched: true },
      { name: '是否有小孩', description: '家中有小孩，需要注意', score: 10, weight: 15, isMatched: false },
      { name: '是否有其他宠物', description: '无其他宠物', score: 15, weight: 15, isMatched: true },
      { name: '作息时间', description: '朝九晚五', score: 10, weight: 10, isMatched: true },
      { name: '宠物特殊需求', description: '需要较多运动', score: 3, weight: 15, isMatched: false }
    ],
    shelterName: '阳光救助站'
  },
  {
    petId: 3,
    petName: '花花',
    petMainImage: 'https://loremflickr.com/400/300/cat,cute',
    species: 'CAT' as any,
    breed: '英短',
    gender: 'FEMALE' as any,
    ageDescription: '6个月',
    personality: 'CALM' as any,
    healthStatus: 'HEALTHY' as any,
    score: 85,
    matchingLevel: MatchingLevel.HIGH,
    factors: [
      { name: '住房类型', description: '适合养猫', score: 25, weight: 25, isMatched: true },
      { name: '养宠经验', description: '经验丰富', score: 20, weight: 20, isMatched: true },
      { name: '是否有小孩', description: '家中无小孩', score: 15, weight: 15, isMatched: true },
      { name: '是否有其他宠物', description: '无其他宠物', score: 15, weight: 15, isMatched: true },
      { name: '作息时间', description: '朝九晚五', score: 10, weight: 10, isMatched: true },
      { name: '宠物特殊需求', description: '性格安静，适合独居', score: 0, weight: 15, isMatched: true }
    ],
    shelterName: '爱心救助站'
  }
]

export default function AdoptionPage() {
  const navigate = useNavigate()
  const isAuthenticated = useUserStore(selectIsAuthenticated)
  const user = useUserStore(selectCurrentUser)

  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(true)
  const [profileVerified, setProfileVerified] = useState(false)
  const [existingProfile, setExistingProfile] = useState<AdopterProfileResponseDTO | null>(null)
  const [matchingPets, setMatchingPets] = useState<MatchingResultDTO[]>([])
  const [selectedPet, setSelectedPet] = useState<MatchingResultDTO | null>(null)
  const [form] = Form.useForm<ProfileFormValues>()

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const handleStepNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleStepPrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmitProfile = async (values: ProfileFormValues) => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      message.success('领养人资料提交成功，请等待审核')
      setExistingProfile({
        ...values,
        id: 1,
        userId: user?.id || 1,
        status: AdopterProfileStatus.PENDING,
        createdAt: new Date().toISOString()
      } as any)
      setCurrentStep(4)
    } catch (error) {
      message.error('提交失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleShowMatching = () => {
    setLoading(true)
    setTimeout(() => {
      setMatchingPets(mockMatchingPets)
      setLoading(false)
    }, 1000)
  }

  const getMatchingLevelColor = (level: MatchingLevel) => {
    switch (level) {
      case MatchingLevel.HIGH:
        return 'success'
      case MatchingLevel.MEDIUM:
        return 'warning'
      case MatchingLevel.LOW:
        return 'error'
    }
  }

  const getMatchingProgressColor = (score: number) => {
    if (score >= 80) return '#52C41A'
    if (score >= 60) return '#FAAD14'
    return '#FF4D4F'
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Result
        status="warning"
        title="请先登录"
        subTitle="您需要登录后才能进行领养人认证和智能匹配"
        extra={
          <Button type="primary" onClick={() => navigate('/login')}>
            去登录
          </Button>
        }
      />
    )
  }

  const steps = [
    {
      title: '个人信息',
      icon: <UserOutlined />
    },
    {
      title: '居住环境',
      icon: <HomeOutlined />
    },
    {
      title: '养宠经验',
      icon: <TrophyOutlined />
    },
    {
      title: '确认提交',
      icon: <CheckCircleOutlined />
    }
  ]

  const renderProfileForm = () => {
    if (existingProfile) {
      return (
        <div className="animate-fade-in">
          <Alert
            message={`您的领养人认证状态：${AdopterProfileStatusLabel[existingProfile.status]}`}
            description={
              existingProfile.status === AdopterProfileStatus.PENDING
                ? '您的资料正在审核中，请耐心等待，审核结果会通过短信通知您。'
                : existingProfile.status === AdopterProfileStatus.VERIFIED
                  ? '恭喜您已通过领养人认证，可以开始申请领养宠物了！'
                  : '您的认证被拒绝，请重新提交资料或联系客服。'
            }
            type={
              existingProfile.status === AdopterProfileStatus.VERIFIED
                ? 'success'
                : existingProfile.status === AdopterProfileStatus.PENDING
                  ? 'info'
                  : 'error'
            }
            showIcon
            style={{ marginBottom: 24 }}
          />

          <Card title="已提交的资料" style={{ borderRadius: 16, border: 'none' }}>
            <Descriptions column={2} bordered>
              <Descriptions.Item label="姓名">{existingProfile.name}</Descriptions.Item>
              <Descriptions.Item label="电话">{existingProfile.phone}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{existingProfile.email}</Descriptions.Item>
              <Descriptions.Item label="身份证号">{existingProfile.idCard.replace(/(.{6}).*(.{4})/, '$1********$2')}</Descriptions.Item>
              <Descriptions.Item label="居住地址">{existingProfile.address}</Descriptions.Item>
              <Descriptions.Item label="住房类型">{HousingTypeLabel[existingProfile.housingType]}</Descriptions.Item>
              <Descriptions.Item label="是否有其他宠物">
                {existingProfile.hasOtherPets ? `是 - ${existingProfile.otherPetDescription || '未说明'}` : '否'}
              </Descriptions.Item>
              <Descriptions.Item label="是否有小孩">
                {existingProfile.hasChildren ? `是 - ${existingProfile.childrenAgeRange || '未说明'}` : '否'}
              </Descriptions.Item>
              <Descriptions.Item label="养宠经验">{ExperienceLevelLabel[existingProfile.experienceLevel]}</Descriptions.Item>
              <Descriptions.Item label="作息时间">{existingProfile.dailySchedule || '未说明'}</Descriptions.Item>
            </Descriptions>
          </Card>

          {existingProfile.status === AdopterProfileStatus.VERIFIED && (
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Button
                type="primary"
                size="large"
                icon={<EyeOutlined />}
                onClick={handleShowMatching}
                style={{ height: 48, padding: '0 48px', fontSize: 16 }}
              >
                开始智能匹配
              </Button>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="animate-fade-in">
        <Alert
          message="温馨提示"
          description="在申请领养宠物之前，请先完成领养人认证。我们需要了解您的基本情况，以便为您推荐最适合的宠物伴侣。"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Card style={{ borderRadius: 16, border: 'none' }}>
          <Steps
            current={currentStep}
            items={steps}
            style={{ marginBottom: 32 }}
          />

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmitProfile}
            initialValues={{
              hasOtherPets: false,
              hasChildren: false
            }}
          >
            {currentStep === 0 && (
              <div className="animate-fade-in">
                <Title level={4} style={{ marginBottom: 24 }}>
                  <UserOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                  个人基本信息
                </Title>
                <Row gutter={16}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="name"
                      label="真实姓名"
                      rules={[{ required: true, message: '请输入真实姓名' }]}
                    >
                      <Input placeholder="请输入真实姓名" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="phone"
                      label="联系电话"
                      rules={[
                        { required: true, message: '请输入联系电话' },
                        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
                      ]}
                    >
                      <Input placeholder="请输入联系电话" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="email"
                      label="电子邮箱"
                      rules={[
                        { required: true, message: '请输入电子邮箱' },
                        { type: 'email', message: '请输入正确的邮箱地址' }
                      ]}
                    >
                      <Input placeholder="请输入电子邮箱" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="idCard"
                      label="身份证号"
                      rules={[
                        { required: true, message: '请输入身份证号' },
                        { pattern: /^\d{17}[\dXx]$/, message: '请输入正确的身份证号' }
                      ]}
                    >
                      <Input placeholder="请输入身份证号" size="large" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item
                  name="address"
                  label="居住地址"
                  rules={[{ required: true, message: '请输入居住地址' }]}
                >
                  <Input placeholder="请输入详细居住地址" size="large" />
                </Form.Item>
              </div>
            )}

            {currentStep === 1 && (
              <div className="animate-fade-in">
                <Title level={4} style={{ marginBottom: 24 }}>
                  <HomeOutlined style={{ color: '#4ECDC4', marginRight: 8 }} />
                  居住环境
                </Title>
                <Form.Item
                  name="housingType"
                  label="住房类型"
                  rules={[{ required: true, message: '请选择住房类型' }]}
                >
                  <Radio.Group size="large">
                    <Radio value={HousingType.HOUSE}>{HousingTypeLabel[HousingType.HOUSE]}</Radio>
                    <Radio value={HousingType.APARTMENT}>{HousingTypeLabel[HousingType.APARTMENT]}</Radio>
                    <Radio value={HousingType.DORM}>{HousingTypeLabel[HousingType.DORM]}</Radio>
                  </Radio.Group>
                </Form.Item>

                <Divider />

                <Form.Item
                  name="hasOtherPets"
                  label="家中是否已有其他宠物？"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>

                <Form.Item
                  noStyle
                  shouldUpdate={(prevValues, currentValues) => prevValues.hasOtherPets !== currentValues.hasOtherPets}
                >
                  {({ getFieldValue }) =>
                    getFieldValue('hasOtherPets') ? (
                      <Form.Item
                        name="otherPetDescription"
                        label="请描述现有宠物（种类、数量、性格等）"
                        rules={[{ required: true, message: '请描述现有宠物' }]}
                      >
                        <TextArea
                          placeholder="例如：2只猫，性格温顺，已绝育"
                          rows={3}
                          size="large"
                        />
                      </Form.Item>
                    ) : null
                  }
                </Form.Item>

                <Divider />

                <Form.Item
                  name="hasChildren"
                  label="家中是否有12岁以下的小孩？"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>

                <Form.Item
                  noStyle
                  shouldUpdate={(prevValues, currentValues) => prevValues.hasChildren !== currentValues.hasChildren}
                >
                  {({ getFieldValue }) =>
                    getFieldValue('hasChildren') ? (
                      <Form.Item
                        name="childrenAgeRange"
                        label="孩子的年龄段"
                        rules={[{ required: true, message: '请选择孩子的年龄段' }]}
                      >
                        <Select placeholder="请选择" size="large" style={{ width: 200 }}>
                          <Option value="0-3">0-3岁</Option>
                          <Option value="4-6">4-6岁</Option>
                          <Option value="7-12">7-12岁</Option>
                        </Select>
                      </Form.Item>
                    ) : null
                  }
                </Form.Item>

                <Divider />

                <Form.Item
                  name="dailySchedule"
                  label="您的日常作息时间（请描述您每天在家的时间）"
                >
                  <TextArea
                    placeholder="例如：朝九晚五，晚上和周末在家时间较多"
                    rows={3}
                    size="large"
                  />
                </Form.Item>
              </div>
            )}

            {currentStep === 2 && (
              <div className="animate-fade-in">
                <Title level={4} style={{ marginBottom: 24 }}>
                  <TrophyOutlined style={{ color: '#FFE66D', marginRight: 8 }} />
                  养宠经验与领养动机
                </Title>

                <Form.Item
                  name="experienceLevel"
                  label="您的养宠经验"
                  rules={[{ required: true, message: '请选择您的养宠经验' }]}
                >
                  <Radio.Group size="large">
                    <Radio value={ExperienceLevel.FIRST_TIME}>
                      {ExperienceLevelLabel[ExperienceLevel.FIRST_TIME]}
                    </Radio>
                    <Radio value={ExperienceLevel.BEGINNER}>
                      {ExperienceLevelLabel[ExperienceLevel.BEGINNER]}
                    </Radio>
                    <Radio value={ExperienceLevel.EXPERIENCED}>
                      {ExperienceLevelLabel[ExperienceLevel.EXPERIENCED]}
                    </Radio>
                  </Radio.Group>
                </Form.Item>

                <Divider />

                <Form.Item
                  name="adoptionMotivation"
                  label="您为什么想领养一只宠物？"
                  rules={[{ required: true, message: '请说明您的领养动机' }]}
                >
                  <TextArea
                    placeholder="请详细描述您的领养动机，这有助于我们为您推荐最适合的宠物"
                    rows={4}
                    size="large"
                  />
                </Form.Item>

                <Alert
                  message="重要提示"
                  description="领养宠物是一项长期承诺，需要您投入时间、精力和金钱。请确保您已做好充分准备，能够为宠物提供一个温暖、稳定的家。"
                  type="warning"
                  showIcon
                />
              </div>
            )}

            {currentStep === 3 && (
              <div className="animate-fade-in">
                <Title level={4} style={{ marginBottom: 24 }}>
                  <CheckCircleOutlined style={{ color: '#52C41A', marginRight: 8 }} />
                  确认提交
                </Title>

                <Descriptions column={2} bordered style={{ marginBottom: 24 }}>
                  <Descriptions.Item label="姓名">{form.getFieldValue('name') || '-'}</Descriptions.Item>
                  <Descriptions.Item label="电话">{form.getFieldValue('phone') || '-'}</Descriptions.Item>
                  <Descriptions.Item label="邮箱">{form.getFieldValue('email') || '-'}</Descriptions.Item>
                  <Descriptions.Item label="住房类型">{form.getFieldValue('housingType') ? HousingTypeLabel[form.getFieldValue('housingType')] : '-'}</Descriptions.Item>
                  <Descriptions.Item label="是否有其他宠物">{form.getFieldValue('hasOtherPets') ? '是' : '否'}</Descriptions.Item>
                  <Descriptions.Item label="是否有小孩">{form.getFieldValue('hasChildren') ? '是' : '否'}</Descriptions.Item>
                  <Descriptions.Item label="养宠经验">{form.getFieldValue('experienceLevel') ? ExperienceLevelLabel[form.getFieldValue('experienceLevel')] : '-'}</Descriptions.Item>
                  <Descriptions.Item label="居住地址">{form.getFieldValue('address') || '-'}</Descriptions.Item>
                </Descriptions>

                <Alert
                  message="提交前请确认"
                  description={
                    <ul>
                      <li>我确认以上信息全部真实有效</li>
                      <li>我理解领养宠物是一项长期承诺</li>
                      <li>我愿意接受救助站的家访和回访</li>
                      <li>我愿意为宠物提供必要的医疗和生活保障</li>
                    </ul>
                  }
                  type="info"
                  showIcon
                />
              </div>
            )}

            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
              <Button
                size="large"
                onClick={handleStepPrev}
                disabled={currentStep === 0}
                style={{ height: 44, padding: '0 24px' }}
              >
                上一步
              </Button>

              {currentStep < 3 ? (
                <Button
                  type="primary"
                  size="large"
                  onClick={handleStepNext}
                  style={{ height: 44, padding: '0 24px' }}
                >
                  下一步
                </Button>
              ) : (
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  loading={loading}
                  style={{ height: 44, padding: '0 24px' }}
                >
                  提交认证申请
                </Button>
              )}
            </div>
          </Form>
        </Card>
      </div>
    )
  }

  const renderMatchingResults = () => {
    if (matchingPets.length === 0) {
      return (
        <div style={{ padding: 80, textAlign: 'center' }}>
          <Empty description="暂无匹配的宠物" />
          <Button
            icon={<ReloadOutlined />}
            onClick={handleShowMatching}
            style={{ marginTop: 16 }}
          >
            重新匹配
          </Button>
        </div>
      )
    }

    if (selectedPet) {
      return (
        <div className="animate-fade-in">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => setSelectedPet(null)}
            style={{ marginBottom: 16 }}
          >
            返回匹配列表
          </Button>

          <Card style={{ borderRadius: 16, border: 'none' }}>
            <Row gutter={24}>
              <Col xs={24} md={8}>
                <img
                  src={selectedPet.petMainImage}
                  alt={selectedPet.petName}
                  style={{
                    width: '100%',
                    height: 300,
                    objectFit: 'cover',
                    borderRadius: 12
                  }}
                />
              </Col>
              <Col xs={24} md={16}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <Title level={2} style={{ margin: 0 }}>{selectedPet.petName}</Title>
                    <div style={{ marginTop: 8 }}>
                      <Tag color="blue">{SpeciesLabel[selectedPet.species]}</Tag>
                      <Tag color="purple">{selectedPet.breed}</Tag>
                      <Tag color="cyan">{GenderLabel[selectedPet.gender]}</Tag>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <Progress
                      type="circle"
                      percent={selectedPet.score}
                      strokeColor={getMatchingProgressColor(selectedPet.score)}
                      size={80}
                      format={(percent) => `${percent}分`}
                    />
                    <div style={{ marginTop: 8 }}>
                      <Tag color={getMatchingLevelColor(selectedPet.matchingLevel)}>
                        {MatchingLevelLabel[selectedPet.matchingLevel]}
                      </Tag>
                    </div>
                  </div>
                </div>

                <Divider />

                <Title level={5} style={{ marginBottom: 16 }}>匹配因素详情</Title>
                {selectedPet.factors.map((factor, index) => (
                  <div key={index} style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <Space>
                        <Text strong>{factor.name}</Text>
                        <Tag color={factor.isMatched ? 'success' : 'error'}>
                          {factor.isMatched ? '匹配' : '不匹配'}
                        </Tag>
                      </Space>
                      <Text type="secondary">
                        {factor.score}/{factor.weight}分
                      </Text>
                    </div>
                    <Progress
                      percent={(factor.score / factor.weight) * 100}
                      showInfo={false}
                      strokeColor={factor.isMatched ? '#52C41A' : '#FF4D4F'}
                      size="small"
                    />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {factor.description}
                    </Text>
                  </div>
                ))}

                <Divider />

                <div style={{ display: 'flex', gap: 12 }}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<HeartOutlined />}
                    onClick={() => navigate(`/pets/${selectedPet.petId}`)}
                    style={{ height: 44, padding: '0 32px' }}
                  >
                    查看详情并申请领养
                  </Button>
                </div>
              </Col>
            </Row>
          </Card>
        </div>
      )
    }

    return (
      <div className="animate-fade-in">
        <div style={{ marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0 }}>
            <PawOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
            智能匹配结果
          </Title>
          <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
            根据您的资料，我们为您推荐了 {matchingPets.length} 只最匹配的宠物
          </Text>
        </div>

        <Row gutter={[16, 16]}>
          {matchingPets.map((pet) => (
            <Col key={pet.petId} xs={24} sm={12} md={8}>
              <Card
                hoverable
                className="pet-card"
                style={{ borderRadius: 16, border: 'none' }}
                onClick={() => setSelectedPet(pet)}
                cover={
                  <div style={{ position: 'relative', height: 200, overflow: 'hidden', borderRadius: '16px 16px 0 0' }}>
                    <img
                      alt={pet.petName}
                      src={pet.petMainImage}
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
                      <Tag
                        color={getMatchingLevelColor(pet.matchingLevel)}
                        style={{ fontSize: 14, padding: '4px 12px' }}
                      >
                        {pet.score}分 · {MatchingLevelLabel[pet.matchingLevel]}
                      </Tag>
                    </div>
                  </div>
                }
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Text strong style={{ fontSize: 18 }}>
                      {pet.petName}
                    </Text>
                    <Tag color="blue">
                      {SpeciesLabel[pet.species]}
                    </Tag>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary" style={{ marginRight: 8 }}>
                      {pet.breed}
                    </Text>
                    <Text type="secondary">{pet.ageDescription}</Text>
                  </div>

                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <Tag color="pink">{PersonalityLabel[pet.personality]}</Tag>
                    <Tag color="green">{HealthStatusLabel[pet.healthStatus]}</Tag>
                  </div>

                  <Divider style={{ margin: '12px 0' }} />

                  <Text type="secondary" style={{ fontSize: 12 }}>
                    来自：{pet.shelterName}
                  </Text>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {matchingPets.length > 0 ? (
        renderMatchingResults()
      ) : (
        <div>
          <div
            style={{
              background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
              borderRadius: 16,
              padding: '32px',
              marginBottom: 24
            }}
          >
            <Title level={2} style={{ color: 'white', margin: 0 }}>
              <HeartOutlined style={{ marginRight: 8 }} />
              领养人认证与智能匹配
            </Title>
            <Text
              style={{
                color: 'rgba(255,255,255,0.9)',
                display: 'block',
                marginTop: 8
              }}
            >
              完成领养人认证后，我们将根据您的情况为您推荐最匹配的宠物
            </Text>
          </div>

          {renderProfileForm()}
        </div>
      )}
    </div>
  )
}
