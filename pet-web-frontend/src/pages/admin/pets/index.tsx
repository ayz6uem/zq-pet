import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Select,
  Switch,
  Empty,
  Skeleton,
  Space,
  Table,
  Input,
  DatePicker,
  Modal,
  Form,
  Radio,
  InputNumber,
  Upload,
  message,
  Popconfirm,
  Avatar
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
  EyeOutlined,
  PawOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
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
  PetStatusLabel
} from '@/types'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input
const { RangePicker } = DatePicker
const { Dragger } = Upload

interface PetTableRow {
  key: number
  id: number
  name: string
  species: Species
  breed: string
  gender: Gender
  ageMonths: number
  healthStatus: HealthStatus
  personality: Personality
  status: PetStatus
  mainImage: string
  createdAt: string
  shelterName: string
}

const mockPets: PetTableRow[] = [
  {
    key: 1,
    id: 1,
    name: '小白',
    species: Species.CAT,
    breed: '橘猫',
    gender: Gender.MALE,
    ageMonths: 12,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.FRIENDLY,
    status: PetStatus.AVAILABLE,
    mainImage: 'https://loremflickr.com/100/100/cat,kitten',
    createdAt: '2024-03-15T10:00:00Z',
    shelterName: '阳光救助站'
  },
  {
    key: 2,
    id: 2,
    name: '旺财',
    species: Species.DOG,
    breed: '金毛',
    gender: Gender.MALE,
    ageMonths: 24,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.ENERGETIC,
    status: PetStatus.ADOPTED,
    mainImage: 'https://loremflickr.com/100/100/dog,golden',
    createdAt: '2024-03-10T10:00:00Z',
    shelterName: '阳光救助站'
  },
  {
    key: 3,
    id: 3,
    name: '花花',
    species: Species.CAT,
    breed: '英短',
    gender: Gender.FEMALE,
    ageMonths: 6,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.CALM,
    status: PetStatus.AVAILABLE,
    mainImage: 'https://loremflickr.com/100/100/cat,cute',
    createdAt: '2024-03-01T10:00:00Z',
    shelterName: '爱心救助站'
  },
  {
    key: 4,
    id: 4,
    name: '小黑',
    species: Species.DOG,
    breed: '柯基',
    gender: Gender.MALE,
    ageMonths: 12,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.PLAYFUL,
    status: PetStatus.RESERVED,
    mainImage: 'https://loremflickr.com/100/100/dog,puppy',
    createdAt: '2024-02-20T10:00:00Z',
    shelterName: '爱心救助站'
  },
  {
    key: 5,
    id: 5,
    name: '团团',
    species: Species.RABBIT,
    breed: '垂耳兔',
    gender: Gender.FEMALE,
    ageMonths: 3,
    healthStatus: HealthStatus.HEALTHY,
    personality: Personality.SHY,
    status: PetStatus.AVAILABLE,
    mainImage: 'https://loremflickr.com/100/100/rabbit,cute',
    createdAt: '2024-02-15T10:00:00Z',
    shelterName: '阳光救助站'
  }
]

interface PetFormValues {
  name: string
  species: Species
  breed: string
  gender: Gender
  ageMonths: number
  weight: number
  color: string
  isNeutered: boolean
  isVaccinated: boolean
  healthStatus: HealthStatus
  personality: Personality
  description: string
  rescueStory: string
  status: PetStatus
}

export default function PetManagement() {
  const [loading, setLoading] = useState(true)
  const [pets, setPets] = useState<PetTableRow[]>([])
  const [filteredPets, setFilteredPets] = useState<PetTableRow[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPet, setEditingPet] = useState<PetTableRow | null>(null)
  const [form] = Form.useForm<PetFormValues>()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState<PetStatus | undefined>()
  const [filterSpecies, setFilterSpecies] = useState<Species | undefined>()

  useEffect(() => {
    const timer = setTimeout(() => {
      setPets(mockPets)
      setFilteredPets(mockPets)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let result = [...pets]

    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(kw) ||
        p.breed.toLowerCase().includes(kw)
      )
    }

    if (filterStatus) {
      result = result.filter(p => p.status === filterStatus)
    }

    if (filterSpecies) {
      result = result.filter(p => p.species === filterSpecies)
    }

    setFilteredPets(result)
  }, [searchKeyword, filterStatus, filterSpecies, pets])

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  const getStatusColor = (status: PetStatus) => {
    switch (status) {
      case PetStatus.AVAILABLE:
        return 'success'
      case PetStatus.RESERVED:
        return 'warning'
      case PetStatus.ADOPTED:
        return 'processing'
      case PetStatus.IN_TREATMENT:
        return 'error'
      default:
        return 'default'
    }
  }

  const handleAdd = () => {
    setEditingPet(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: PetTableRow) => {
    setEditingPet(record)
    form.setFieldsValue({
      name: record.name,
      species: record.species,
      breed: record.breed,
      gender: record.gender,
      ageMonths: record.ageMonths,
      healthStatus: record.healthStatus,
      personality: record.personality,
      status: record.status
    })
    setModalVisible(true)
  }

  const handleDelete = (record: PetTableRow) => {
    setPets(pets.filter(p => p.id !== record.id))
    message.success('删除成功')
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await new Promise(resolve => setTimeout(resolve, 1000))

      if (editingPet) {
        setPets(pets.map(p => p.id === editingPet.id ? { ...p, ...values } : p))
        message.success('更新成功')
      } else {
        const newPet: PetTableRow = {
          key: Date.now(),
          id: Date.now(),
          ...values,
          weight: 0,
          color: '',
          isNeutered: false,
          isVaccinated: false,
          description: '',
          rescueStory: '',
          mainImage: 'https://loremflickr.com/100/100/pet',
          createdAt: new Date().toISOString(),
          shelterName: '阳光救助站'
        }
        setPets([newPet, ...pets])
        message.success('发布成功')
      }

      setModalVisible(false)
    } catch (error) {
      console.error('Form validation failed:', error)
    }
  }

  const columns: ColumnsType<PetTableRow> = [
    {
      title: '照片',
      dataIndex: 'mainImage',
      key: 'mainImage',
      width: 80,
      render: (image, record) => (
        <Avatar
          size={48}
          src={image}
          style={{ borderRadius: 8 }}
        />
      )
    },
    {
      title: '名字',
      dataIndex: 'name',
      key: 'name',
      width: 100,
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: '物种',
      dataIndex: 'species',
      key: 'species',
      width: 80,
      render: (species) => <Tag color="blue">{SpeciesLabel[species]}</Tag>
    },
    {
      title: '品种',
      dataIndex: 'breed',
      key: 'breed',
      width: 100
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 60,
      render: (gender) => GenderLabel[gender]
    },
    {
      title: '年龄',
      dataIndex: 'ageMonths',
      key: 'ageMonths',
      width: 80,
      render: (months) => months >= 12 ? `${Math.floor(months / 12)}岁${months % 12}个月` : `${months}个月`
    },
    {
      title: '性格',
      dataIndex: 'personality',
      key: 'personality',
      width: 80,
      render: (personality) => <Tag color="pink">{PersonalityLabel[personality]}</Tag>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {PetStatusLabel[status]}
        </Tag>
      )
    },
    {
      title: '救助站',
      dataIndex: 'shelterName',
      key: 'shelterName',
      width: 120
    },
    {
      title: '发布时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 100,
      render: (date) => formatDate(date)
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该宠物信息吗？"
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          <PawOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
          宠物管理
        </Title>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          style={{ height: 40 }}
        >
          发布宠物
        </Button>
      </div>

      <Card
        style={{ borderRadius: 16, border: 'none', marginBottom: 16 }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={6}>
            <Input
              placeholder="搜索宠物名字或品种..."
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={4}>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: '100%' }}
              value={filterStatus}
              onChange={setFilterStatus}
            >
              {Object.values(PetStatus).map((status) => (
                <Option key={status} value={status}>
                  {PetStatusLabel[status]}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={4}>
            <Select
              placeholder="物种筛选"
              allowClear
              style={{ width: '100%' }}
              value={filterSpecies}
              onChange={setFilterSpecies}
            >
              {Object.values(Species).map((species) => (
                <Option key={species} value={species}>
                  {SpeciesLabel[species]}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={6}>
            <RangePicker style={{ width: '100%' }} placeholder={['开始日期', '结束日期']} />
          </Col>
          <Col xs={24} sm={4}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
              >
                搜索
              </Button>
              <Button
                onClick={() => {
                  setSearchKeyword('')
                  setFilterStatus(undefined)
                  setFilterSpecies(undefined)
                }}
              >
                重置
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card
        style={{ borderRadius: 16, border: 'none' }}
      >
        <Table
          columns={columns}
          dataSource={filteredPets}
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
      </Card>

      <Modal
        title={
          <span>
            {editingPet ? <EditOutlined style={{ color: '#FF6B6B', marginRight: 8 }} /> : <PlusOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />}
            {editingPet ? '编辑宠物信息' : '发布宠物'}
          </span>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        width={720}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setModalVisible(false)}>取消</Button>
            <Button type="primary" onClick={handleSubmit}>
              {editingPet ? '保存修改' : '发布'}
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            isNeutered: false,
            isVaccinated: false,
            status: PetStatus.AVAILABLE
          }}
        >
          <Row gutter={[16, 8]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="宠物名字"
                rules={[{ required: true, message: '请输入宠物名字' }]}
              >
                <Input placeholder="请输入宠物名字" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="species"
                label="物种"
                rules={[{ required: true, message: '请选择物种' }]}
              >
                <Select placeholder="请选择物种">
                  {Object.values(Species).map((species) => (
                    <Option key={species} value={species}>
                      {SpeciesLabel[species]}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="breed"
                label="品种"
                rules={[{ required: true, message: '请输入品种' }]}
              >
                <Input placeholder="请输入品种" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="gender"
                label="性别"
                rules={[{ required: true, message: '请选择性别' }]}
              >
                <Radio.Group>
                  {Object.values(Gender).map((gender) => (
                    <Radio key={gender} value={gender}>
                      {GenderLabel[gender]}
                    </Radio>
                  ))}
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="ageMonths"
                label="年龄（月）"
                rules={[{ required: true, message: '请输入年龄' }]}
              >
                <InputNumber
                  placeholder="请输入年龄"
                  min={0}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select placeholder="请选择状态">
                  {Object.values(PetStatus).map((status) => (
                    <Option key={status} value={status}>
                      {PetStatusLabel[status]}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="healthStatus"
                label="健康状态"
                rules={[{ required: true, message: '请选择健康状态' }]}
              >
                <Select placeholder="请选择健康状态">
                  {Object.values(HealthStatus).map((status) => (
                    <Option key={status} value={status}>
                      {HealthStatusLabel[status]}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="personality"
                label="性格"
                rules={[{ required: true, message: '请选择性格' }]}
              >
                <Select placeholder="请选择性格">
                  {Object.values(Personality).map((p) => (
                    <Option key={p} value={p}>
                      {PersonalityLabel[p]}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="上传照片">
            <Dragger
              listType="picture-card"
              beforeUpload={() => false}
              maxCount={9}
            >
              <div>
                <PlusOutlined style={{ fontSize: 24, color: '#FF6B6B' }} />
                <div style={{ marginTop: 8, color: '#8C8C8C' }}>点击或拖拽上传</div>
              </div>
            </Dragger>
          </Form.Item>

          <Row gutter={[16, 8]}>
            <Col xs={24} sm={8}>
              <Form.Item name="isNeutered" valuePropName="checked" label="已绝育">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="isVaccinated" valuePropName="checked" label="已免疫">
                <Switch checkedChildren="是" unCheckedChildren="否" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="宠物描述"
          >
            <TextArea
              placeholder="请描述宠物的特点、习惯等"
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="rescueStory"
            label="救助故事"
          >
            <TextArea
              placeholder="请描述宠物的救助经历"
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
