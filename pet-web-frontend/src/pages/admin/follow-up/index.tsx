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
  Input,
  Modal,
  Form,
  message,
  Tabs,
  Timeline,
  Avatar,
  Descriptions,
  Progress,
  Divider,
  List,
  Statistic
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
  CameraOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  AdoptionFollowUp,
  FollowUpType,
  FollowUpTypeLabel,
  PetStatusAfterAdoption,
  PetStatusAfterAdoptionLabel,
  ApplicationStatus
} from '@/types'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs

interface FollowUpTableRow {
  key: number
  id: number
  applicationId: number
  petName: string
  petImage: string
  adopterName: string
  followUpType: FollowUpType
  followUpDate: string
  petStatus: PetStatusAfterAdoption
  notes: string
  createdAt: string
  isScheduled: boolean
}

interface ScheduledFollowUp {
  id: number
  applicationId: number
  petName: string
  petImage: string
  adopterName: string
  followUpType: FollowUpType
  scheduledDate: string
  daysUntil: number
  isOverdue: boolean
}

const mockFollowUps: FollowUpTableRow[] = [
  {
    key: 1,
    id: 1,
    applicationId: 1,
    petName: '小白',
    petImage: 'https://loremflickr.com/100/100/cat,kitten',
    adopterName: '张三',
    followUpType: FollowUpType.PHONE,
    followUpDate: '2024-03-17T10:30:00Z',
    petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
    notes: '小白适应良好，很粘人，吃饭正常。已经学会使用猫砂盆。',
    createdAt: '2024-03-17T11:00:00Z',
    isScheduled: false
  },
  {
    key: 2,
    id: 2,
    applicationId: 2,
    petName: '旺财',
    petImage: 'https://loremflickr.com/100/100/dog,golden',
    adopterName: '李四',
    followUpType: FollowUpType.HOME_VISIT,
    followUpDate: '2024-03-15T14:00:00Z',
    petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
    notes: '家访情况良好，家中环境干净，狗窝舒适，遛狗时间充足。旺财与家人相处融洽。',
    createdAt: '2024-03-15T16:00:00Z',
    isScheduled: false
  },
  {
    key: 3,
    id: 3,
    applicationId: 3,
    petName: '花花',
    petImage: 'https://loremflickr.com/100/100/cat,cute',
    adopterName: '王五',
    followUpType: FollowUpType.PHOTO_UPDATE,
    followUpDate: '2024-03-14T09:00:00Z',
    petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
    notes: '花花胖了一斤，很活泼。已上传最新照片。',
    createdAt: '2024-03-14T10:00:00Z',
    isScheduled: false
  }
]

const mockScheduledFollowUps: ScheduledFollowUp[] = [
  {
    id: 101,
    applicationId: 4,
    petName: '小黑',
    petImage: 'https://loremflickr.com/100/100/dog,puppy',
    adopterName: '赵六',
    followUpType: FollowUpType.PHONE,
    scheduledDate: '2024-03-20T10:00:00Z',
    daysUntil: 3,
    isOverdue: false
  },
  {
    id: 102,
    applicationId: 5,
    petName: '团团',
    petImage: 'https://loremflickr.com/100/100/rabbit,cute',
    adopterName: '钱七',
    followUpType: FollowUpType.PHONE,
    scheduledDate: '2024-03-12T10:00:00Z',
    daysUntil: -5,
    isOverdue: true
  }
]

const statusColorMap: Record<PetStatusAfterAdoption, string> = {
  [PetStatusAfterAdoption.ADJUSTING_WELL]: 'success',
  [PetStatusAfterAdoption.NEEDS_SUPPORT]: 'warning',
  [PetStatusAfterAdoption.CONCERN]: 'error'
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function FollowUpManagement() {
  const [loading, setLoading] = useState(true)
  const [followUps, setFollowUps] = useState<FollowUpTableRow[]>([])
  const [filteredFollowUps, setFilteredFollowUps] = useState<FollowUpTableRow[]>([])
  const [scheduledFollowUps, setScheduledFollowUps] = useState<ScheduledFollowUp[]>([])
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedFollowUp, setSelectedFollowUp] = useState<FollowUpTableRow | null>(null)
  const [createVisible, setCreateVisible] = useState(false)
  const [activeTab, setActiveTab] = useState<string>('history')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState<FollowUpType | undefined>()
  const [filterStatus, setFilterStatus] = useState<PetStatusAfterAdoption | undefined>()
  const [createForm] = Form.useForm()

  useEffect(() => {
    const timer = setTimeout(() => {
      setFollowUps(mockFollowUps)
      setFilteredFollowUps(mockFollowUps)
      setScheduledFollowUps(mockScheduledFollowUps)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let result = [...followUps]

    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      result = result.filter(f =>
        f.petName.toLowerCase().includes(kw) ||
        f.adopterName.toLowerCase().includes(kw)
      )
    }

    if (filterType) {
      result = result.filter(f => f.followUpType === filterType)
    }

    if (filterStatus) {
      result = result.filter(f => f.petStatus === filterStatus)
    }

    setFilteredFollowUps(result)
  }, [searchKeyword, filterType, filterStatus, followUps])

  const handleViewDetail = (record: FollowUpTableRow) => {
    setSelectedFollowUp(record)
    setDetailVisible(true)
  }

  const handleSubmitCreate = async () => {
    try {
      const values = await createForm.validateFields()
      console.log('Create follow up:', values)
      const newFollowUp: FollowUpTableRow = {
        key: Date.now(),
        id: Date.now(),
        applicationId: 1,
        petName: '新回访宠物',
        petImage: 'https://loremflickr.com/100/100/pet',
        adopterName: '新领养人',
        followUpType: values.followUpType,
        followUpDate: new Date().toISOString(),
        petStatus: values.petStatus,
        notes: values.notes,
        createdAt: new Date().toISOString(),
        isScheduled: false
      }
      setFollowUps([newFollowUp, ...followUps])
      setCreateVisible(false)
      createForm.resetFields()
      message.success('回访记录创建成功')
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const columns: ColumnsType<FollowUpTableRow> = [
    {
      title: '宠物',
      dataIndex: 'petName',
      key: 'petName',
      width: 150,
      render: (name, record) => (
        <Space>
          <Avatar
            size={40}
            src={record.petImage}
            style={{ borderRadius: 8 }}
          />
          <Text strong>{name}</Text>
        </Space>
      )
    },
    {
      title: '领养人',
      dataIndex: 'adopterName',
      key: 'adopterName',
      width: 100
    },
    {
      title: '回访类型',
      dataIndex: 'followUpType',
      key: 'followUpType',
      width: 100,
      render: (type) => {
        let icon
        switch (type) {
          case FollowUpType.PHONE:
            icon = <PhoneOutlined />
            break
          case FollowUpType.HOME_VISIT:
            icon = <HomeOutlined />
            break
          case FollowUpType.PHOTO_UPDATE:
            icon = <CameraOutlined />
            break
        }
        return (
          <Tag>
            {icon} {FollowUpTypeLabel[type]}
          </Tag>
        )
      }
    },
    {
      title: '宠物状态',
      dataIndex: 'petStatus',
      key: 'petStatus',
      width: 120,
      render: (status) => (
        <Tag color={statusColorMap[status]}>
          {status === PetStatusAfterAdoption.ADJUSTING_WELL && <CheckCircleOutlined />}
          {status === PetStatusAfterAdoption.NEEDS_SUPPORT && <ExclamationCircleOutlined />}
          {status === PetStatusAfterAdoption.CONCERN && <ExclamationCircleOutlined />}
          {' '}
          {PetStatusAfterAdoptionLabel[status]}
        </Tag>
      )
    },
    {
      title: '回访时间',
      dataIndex: 'followUpDate',
      key: 'followUpDate',
      width: 160,
      render: (date) => formatDate(date)
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      width: 200,
      render: (text) => (
        <Text type="secondary" ellipsis={{ tooltip: text }}>
          {text}
        </Text>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          查看
        </Button>
      )
    }
  ]

  const renderScheduledFollowUps = () => {
    if (scheduledFollowUps.length === 0) {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="暂无计划回访"
        />
      )
    }

    return (
      <List
        dataSource={scheduledFollowUps}
        renderItem={(item) => (
          <List.Item style={{ borderRadius: 12, marginBottom: 8, padding: 16, background: item.isOverdue ? '#FFF2F0' : '#F6FFED' }}>
            <List.Item.Meta
              avatar={
                <Avatar
                  size={56}
                  src={item.petImage}
                  style={{ borderRadius: 8 }}
                />
              }
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text strong>{item.petName}</Text>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      ({item.adopterName})
                    </Text>
                  </div>
                  <Tag color={item.isOverdue ? 'error' : 'warning'}>
                    {item.isOverdue ? `已逾期 ${Math.abs(item.daysUntil)} 天` : `${item.daysUntil} 天后`}
                  </Tag>
                </div>
              }
              description={
                <div style={{ marginTop: 8 }}>
                  <Tag>
                    {item.followUpType === FollowUpType.PHONE && <PhoneOutlined />}
                    {item.followUpType === FollowUpType.HOME_VISIT && <HomeOutlined />}
                    {item.followUpType === FollowUpType.PHOTO_UPDATE && <CameraOutlined />}
                    {' '}
                    {FollowUpTypeLabel[item.followUpType]}
                  </Tag>
                  <Text type="secondary" style={{ marginLeft: 16 }}>
                    <CalendarOutlined style={{ marginRight: 4 }} />
                    {formatDate(item.scheduledDate)}
                  </Text>
                </div>
              }
            />
            <Button type="primary" size="small">
              完成回访
            </Button>
          </List.Item>
        )}
      />
    )
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          <FileTextOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
          回访管理
        </Title>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => setCreateVisible(true)}
          style={{ height: 40 }}
        >
          新建回访记录
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #52C41A 0%, #73D13D 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>适应良好</Text>}
              value={followUps.filter(f => f.petStatus === PetStatusAfterAdoption.ADJUSTING_WELL).length}
              prefix={<CheckCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #FAAD14 0%, #FFC53D 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>需要关注</Text>}
              value={followUps.filter(f => f.petStatus === PetStatusAfterAdoption.NEEDS_SUPPORT).length}
              prefix={<ExclamationCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            style={{
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #FF4D4F 0%, #FF7875 100%)'
            }}
          >
            <Statistic
              title={<Text style={{ color: 'rgba(255,255,255,0.8)' }}>计划回访（含逾期）</Text>}
              value={scheduledFollowUps.length}
              prefix={<ClockCircleOutlined style={{ color: 'white' }} />}
              valueStyle={{ color: 'white', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="回访历史" key="history">
          <Card
            style={{ borderRadius: 16, border: 'none', marginBottom: 16 }}
          >
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={6}>
                <Input
                  placeholder="搜索宠物名或领养人姓名..."
                  prefix={<SearchOutlined />}
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={5}>
                <Select
                  placeholder="回访类型"
                  allowClear
                  style={{ width: '100%' }}
                  value={filterType}
                  onChange={setFilterType}
                >
                  {Object.values(FollowUpType).map((type) => (
                    <Option key={type} value={type}>
                      {FollowUpTypeLabel[type]}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={5}>
                <Select
                  placeholder="宠物状态"
                  allowClear
                  style={{ width: '100%' }}
                  value={filterStatus}
                  onChange={setFilterStatus}
                >
                  {Object.values(PetStatusAfterAdoption).map((status) => (
                    <Option key={status} value={status}>
                      {PetStatusAfterAdoptionLabel[status]}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={8}>
                <Space>
                  <Button type="primary" icon={<SearchOutlined />}>搜索</Button>
                  <Button
                    onClick={() => {
                      setSearchKeyword('')
                      setFilterType(undefined)
                      setFilterStatus(undefined)
                    }}
                  >
                    重置
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>

          <Card style={{ borderRadius: 16, border: 'none' }}>
            <Table
              columns={columns}
              dataSource={filteredFollowUps}
              loading={loading}
              scroll={{ x: 1000 }}
              pagination={{
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条记录`
              }}
            />
          </Card>
        </TabPane>

        <TabPane tab="计划回访" key="scheduled">
          <Card style={{ borderRadius: 16, border: 'none' }}>
            {renderScheduledFollowUps()}
          </Card>
        </TabPane>
      </Tabs>

      <Modal
        title={
          <span>
            <EyeOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
            回访详情
          </span>
        }
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={600}
        footer={
          <Button onClick={() => setDetailVisible(false)}>关闭</Button>
        }
      >
        {selectedFollowUp && (
          <>
            <Card
              style={{ borderRadius: 12, border: 'none', marginBottom: 16 }}
              bodyStyle={{ padding: 16 }}
            >
              <Row gutter={16} align="middle">
                <Col span={4}>
                  <Avatar
                    size={64}
                    src={selectedFollowUp.petImage}
                    style={{ borderRadius: 12 }}
                  />
                </Col>
                <Col span={20}>
                  <Title level={4} style={{ marginBottom: 8 }}>
                    {selectedFollowUp.petName}
                    <Tag
                      color={statusColorMap[selectedFollowUp.petStatus]}
                      style={{ marginLeft: 8 }}
                    >
                      {PetStatusAfterAdoptionLabel[selectedFollowUp.petStatus]}
                    </Tag>
                  </Title>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Text type="secondary">领养人：</Text>
                      <Text strong>{selectedFollowUp.adopterName}</Text>
                    </Col>
                    <Col span={12}>
                      <Text type="secondary">回访类型：</Text>
                      <Tag>
                        {selectedFollowUp.followUpType === FollowUpType.PHONE && <PhoneOutlined />}
                        {selectedFollowUp.followUpType === FollowUpType.HOME_VISIT && <HomeOutlined />}
                        {selectedFollowUp.followUpType === FollowUpType.PHOTO_UPDATE && <CameraOutlined />}
                        {' '}
                        {FollowUpTypeLabel[selectedFollowUp.followUpType]}
                      </Tag>
                    </Col>
                  </Row>
                  <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                    回访时间：{formatDate(selectedFollowUp.followUpDate)}
                  </Text>
                </Col>
              </Row>
            </Card>

            <Card
              title="回访备注"
              style={{ borderRadius: 12, border: 'none' }}
              bodyStyle={{ padding: 16 }}
            >
              <Text type="secondary" style={{ lineHeight: 1.8 }}>
                {selectedFollowUp.notes}
              </Text>
            </Card>
          </>
        )}
      </Modal>

      <Modal
        title={
          <span>
            <PlusOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
            新建回访记录
          </span>
        }
        open={createVisible}
        onCancel={() => setCreateVisible(false)}
        onOk={handleSubmitCreate}
        okText="提交"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item
            name="applicationId"
            label="选择领养申请"
            rules={[{ required: true, message: '请选择领养申请' }]}
          >
            <Select placeholder="请选择领养申请">
              <Option value={1}>申请 #1 - 小白 (张三)</Option>
              <Option value={2}>申请 #2 - 旺财 (李四)</Option>
              <Option value={3}>申请 #3 - 花花 (王五)</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="followUpType"
            label="回访类型"
            rules={[{ required: true, message: '请选择回访类型' }]}
          >
            <Select placeholder="请选择回访类型">
              {Object.values(FollowUpType).map((type) => (
                <Option key={type} value={type}>
                  {type === FollowUpType.PHONE && <PhoneOutlined />}
                  {type === FollowUpType.HOME_VISIT && <HomeOutlined />}
                  {type === FollowUpType.PHOTO_UPDATE && <CameraOutlined />}
                  {' '}
                  {FollowUpTypeLabel[type]}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="petStatus"
            label="宠物状态"
            rules={[{ required: true, message: '请选择宠物状态' }]}
          >
            <Select placeholder="请选择宠物状态">
              {Object.values(PetStatusAfterAdoption).map((status) => (
                <Option key={status} value={status}>
                  <Tag color={statusColorMap[status]}>
                    {PetStatusAfterAdoptionLabel[status]}
                  </Tag>
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="notes"
            label="回访备注"
            rules={[{ required: true, message: '请输入回访备注' }]}
          >
            <TextArea
              placeholder="请详细描述回访情况..."
              rows={4}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
