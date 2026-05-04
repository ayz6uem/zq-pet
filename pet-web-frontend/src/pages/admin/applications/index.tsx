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
  InputNumber,
  message,
  DatePicker,
  Tabs,
  Timeline,
  Avatar,
  Descriptions,
  Progress,
  Divider,
  Popconfirm,
  Statistic
} from 'antd'
import {
  SearchOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
  ClockCircleOutlined,
  UserOutlined,
  HomeOutlined,
  CalendarOutlined,
  FileTextOutlined,
  StarOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  AdoptionApplication,
  ApplicationStatus,
  ApplicationStatusLabel,
  AdopterProfile,
  PetResponseDTO,
  HousingType,
  HousingTypeLabel,
  ExperienceLevel,
  ExperienceLevelLabel,
  PetMatchingScore
} from '@/types'
import dayjs, { Dayjs } from 'dayjs'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs

interface ApplicationTableRow {
  key: number
  id: number
  petName: string
  petImage: string
  adopterName: string
  adopterPhone: string
  status: ApplicationStatus
  matchingScore: number
  submittedAt: string
  shelterName: string
}

interface ProgressItem {
  status: 'wait' | 'process' | 'finish' | 'error'
  title: string
  description: string
  time: string
}

const mockApplications: ApplicationTableRow[] = [
  {
    key: 1,
    id: 1,
    petName: '小白',
    petImage: 'https://loremflickr.com/100/100/cat,kitten',
    adopterName: '张三',
    adopterPhone: '13800138001',
    status: ApplicationStatus.SUBMITTED,
    matchingScore: 85,
    submittedAt: '2024-03-15T10:30:00Z',
    shelterName: '阳光救助站'
  },
  {
    key: 2,
    id: 2,
    petName: '旺财',
    petImage: 'https://loremflickr.com/100/100/dog,golden',
    adopterName: '李四',
    adopterPhone: '13800138002',
    status: ApplicationStatus.UNDER_REVIEW,
    matchingScore: 92,
    submittedAt: '2024-03-14T14:20:00Z',
    shelterName: '阳光救助站'
  },
  {
    key: 3,
    id: 3,
    petName: '花花',
    petImage: 'https://loremflickr.com/100/100/cat,cute',
    adopterName: '王五',
    adopterPhone: '13800138003',
    status: ApplicationStatus.HOME_VISIT_SCHEDULED,
    matchingScore: 78,
    submittedAt: '2024-03-13T09:15:00Z',
    shelterName: '爱心救助站'
  },
  {
    key: 4,
    id: 4,
    petName: '小黑',
    petImage: 'https://loremflickr.com/100/100/dog,puppy',
    adopterName: '赵六',
    adopterPhone: '13800138004',
    status: ApplicationStatus.APPROVED,
    matchingScore: 95,
    submittedAt: '2024-03-10T16:00:00Z',
    shelterName: '爱心救助站'
  },
  {
    key: 5,
    id: 5,
    petName: '团团',
    petImage: 'https://loremflickr.com/100/100/rabbit,cute',
    adopterName: '钱七',
    adopterPhone: '13800138005',
    status: ApplicationStatus.REJECTED,
    matchingScore: 45,
    submittedAt: '2024-03-08T11:30:00Z',
    shelterName: '阳光救助站'
  }
]

const mockProgress: ProgressItem[] = [
  {
    status: 'finish',
    title: '申请提交',
    description: '领养申请已提交，等待审核',
    time: '2024-03-15 10:30'
  },
  {
    status: 'process',
    title: '资料审核',
    description: '审核人员正在审核您的申请资料',
    time: '2024-03-15 14:00'
  },
  {
    status: 'wait',
    title: '家访安排',
    description: '审核通过后将安排家访考察',
    time: ''
  },
  {
    status: 'wait',
    title: '领养批准',
    description: '家访通过后即可批准领养',
    time: ''
  },
  {
    status: 'wait',
    title: '完成领养',
    description: '签署领养协议，领取宠物',
    time: ''
  }
]

const statusColorMap: Record<ApplicationStatus, string> = {
  [ApplicationStatus.SUBMITTED]: 'default',
  [ApplicationStatus.UNDER_REVIEW]: 'processing',
  [ApplicationStatus.HOME_VISIT_SCHEDULED]: 'warning',
  [ApplicationStatus.APPROVED]: 'success',
  [ApplicationStatus.ADOPTED]: 'success',
  [ApplicationStatus.REJECTED]: 'error',
  [ApplicationStatus.CANCELLED]: 'default'
}

const getScoreColor = (score: number) => {
  if (score >= 80) return '#52C41A'
  if (score >= 60) return '#FAAD14'
  return '#FF4D4F'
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

export default function ApplicationReview() {
  const [loading, setLoading] = useState(true)
  const [applications, setApplications] = useState<ApplicationTableRow[]>([])
  const [filteredApplications, setFilteredApplications] = useState<ApplicationTableRow[]>([])
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState<ApplicationTableRow | null>(null)
  const [activeTab, setActiveTab] = useState<string>('info')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | undefined>()
  const [homeVisitVisible, setHomeVisitVisible] = useState(false)
  const [reviewVisible, setReviewVisible] = useState(false)
  const [homeVisitForm] = Form.useForm()
  const [reviewForm] = Form.useForm()

  useEffect(() => {
    const timer = setTimeout(() => {
      setApplications(mockApplications)
      setFilteredApplications(mockApplications)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let result = [...applications]

    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      result = result.filter(a =>
        a.petName.toLowerCase().includes(kw) ||
        a.adopterName.toLowerCase().includes(kw) ||
        a.adopterPhone.includes(kw)
      )
    }

    if (filterStatus) {
      result = result.filter(a => a.status === filterStatus)
    }

    setFilteredApplications(result)
  }, [searchKeyword, filterStatus, applications])

  const handleViewDetail = (record: ApplicationTableRow) => {
    setSelectedApplication(record)
    setDetailVisible(true)
    setActiveTab('info')
  }

  const handleStartReview = () => {
    if (!selectedApplication) return
    setApplications(applications.map(a => a.id === selectedApplication.id
      ? { ...a, status: ApplicationStatus.UNDER_REVIEW }
      : a
    ))
    setSelectedApplication({ ...selectedApplication, status: ApplicationStatus.UNDER_REVIEW })
    message.success('已开始审核')
  }

  const handleScheduleHomeVisit = () => {
    setHomeVisitVisible(true)
  }

  const handleSubmitHomeVisit = async () => {
    try {
      const values = await homeVisitForm.validateFields()
      console.log('Home visit schedule:', values)
      if (selectedApplication) {
        setApplications(applications.map(a => a.id === selectedApplication.id
          ? { ...a, status: ApplicationStatus.HOME_VISIT_SCHEDULED }
          : a
        ))
        setSelectedApplication({ ...selectedApplication, status: ApplicationStatus.HOME_VISIT_SCHEDULED })
      }
      setHomeVisitVisible(false)
      message.success('家访已安排')
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const handleShowReview = (approved: boolean) => {
    reviewForm.setFieldsValue({ approved })
    setReviewVisible(true)
  }

  const handleSubmitReview = async () => {
    try {
      const values = await reviewForm.validateFields()
      console.log('Review:', values)
      if (selectedApplication) {
        const newStatus = values.approved
          ? ApplicationStatus.APPROVED
          : ApplicationStatus.REJECTED
        setApplications(applications.map(a => a.id === selectedApplication.id
          ? { ...a, status: newStatus }
          : a
        ))
        setSelectedApplication({ ...selectedApplication, status: newStatus })
      }
      setReviewVisible(false)
      message.success(values.approved ? '申请已批准' : '申请已拒绝')
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const columns: ColumnsType<ApplicationTableRow> = [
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
      width: 100,
      render: (name, record) => (
        <div>
          <Text>{name}</Text>
          <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
            {record.adopterPhone}
          </Text>
        </div>
      )
    },
    {
      title: '匹配度',
      dataIndex: 'matchingScore',
      key: 'matchingScore',
      width: 120,
      render: (score) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Progress
            type="circle"
            percent={score}
            width={50}
            strokeColor={getScoreColor(score)}
          />
          <Text strong style={{ color: getScoreColor(score) }}>
            {score}分
          </Text>
        </div>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={statusColorMap[status]}>
          {ApplicationStatusLabel[status]}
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
      title: '申请时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 160,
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
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
        </Space>
      )
    }
  ]

  const renderActionButtons = () => {
    if (!selectedApplication) return null

    const buttons: React.ReactNode[] = []

    switch (selectedApplication.status) {
      case ApplicationStatus.SUBMITTED:
        buttons.push(
          <Button key="start" type="primary" onClick={handleStartReview}>
            开始审核
          </Button>
        )
        break
      case ApplicationStatus.UNDER_REVIEW:
        buttons.push(
          <Button key="schedule" type="primary" onClick={handleScheduleHomeVisit}>
            安排家访
          </Button>
        )
        buttons.push(
          <Popconfirm
            key="reject-confirm"
            title="确定拒绝此申请吗？"
            onConfirm={() => handleShowReview(false)}
            okText="确定"
            cancelText="取消"
          >
            <Button danger>拒绝申请</Button>
          </Popconfirm>
        )
        break
      case ApplicationStatus.HOME_VISIT_SCHEDULED:
        buttons.push(
          <Button key="approve" type="primary" onClick={() => handleShowReview(true)}>
            批准领养
          </Button>
        )
        buttons.push(
          <Button key="reject" danger onClick={() => handleShowReview(false)}>
            拒绝申请
          </Button>
        )
        break
      default:
        break
    }

    return buttons.length > 0 ? (
      <Space style={{ marginTop: 16 }}>{buttons}</Space>
    ) : null
  }

  return (
    <div className="animate-fade-in">
      <Title level={3} style={{ marginBottom: 24 }}>
        <FileTextOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
        申请审核
      </Title>

      <Card
        style={{ borderRadius: 16, border: 'none', marginBottom: 16 }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8}>
            <Input
              placeholder="搜索宠物名/领养人姓名/手机号..."
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={6}>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: '100%' }}
              value={filterStatus}
              onChange={setFilterStatus}
            >
              {Object.values(ApplicationStatus).map((status) => (
                <Option key={status} value={status}>
                  {ApplicationStatusLabel[status]}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={10}>
            <Space>
              <Button type="primary" icon={<SearchOutlined />}>搜索</Button>
              <Button
                onClick={() => {
                  setSearchKeyword('')
                  setFilterStatus(undefined)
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
          dataSource={filteredApplications}
          loading={loading}
          scroll={{ x: 1000 }}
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
            <EyeOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
            申请详情
          </span>
        }
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={800}
        footer={null}
      >
        {selectedApplication && (
          <>
            <Card
              style={{ borderRadius: 12, border: 'none', marginBottom: 16 }}
              bodyStyle={{ padding: 16 }}
            >
              <Row gutter={16} align="middle">
                <Col span={6}>
                  <Avatar
                    size={80}
                    src={selectedApplication.petImage}
                    style={{ borderRadius: 12 }}
                  />
                </Col>
                <Col span={18}>
                  <Title level={4} style={{ marginBottom: 8 }}>
                    {selectedApplication.petName}
                    <Tag
                      color={statusColorMap[selectedApplication.status]}
                      style={{ marginLeft: 8 }}
                    >
                      {ApplicationStatusLabel[selectedApplication.status]}
                    </Tag>
                  </Title>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Text type="secondary">领养人：</Text>
                      <Text strong>{selectedApplication.adopterName}</Text>
                    </Col>
                    <Col span={8}>
                      <Text type="secondary">联系电话：</Text>
                      <Text>{selectedApplication.adopterPhone}</Text>
                    </Col>
                    <Col span={8}>
                      <Text type="secondary">申请时间：</Text>
                      <Text>{formatDate(selectedApplication.submittedAt)}</Text>
                    </Col>
                  </Row>
                  <Divider style={{ margin: '12px 0' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div>
                      <Text type="secondary" style={{ marginRight: 8 }}>匹配度：</Text>
                      <Text
                        strong
                        style={{ fontSize: 20, color: getScoreColor(selectedApplication.matchingScore) }}
                      >
                        {selectedApplication.matchingScore}分
                      </Text>
                    </div>
                    <Progress
                      percent={selectedApplication.matchingScore}
                      strokeColor={getScoreColor(selectedApplication.matchingScore)}
                      style={{ width: 200 }}
                    />
                  </div>
                </Col>
              </Row>
            </Card>

            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane tab="基本信息" key="info">
                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="领养人姓名">
                    {selectedApplication.adopterName}
                  </Descriptions.Item>
                  <Descriptions.Item label="联系电话">
                    {selectedApplication.adopterPhone}
                  </Descriptions.Item>
                  <Descriptions.Item label="救助站">
                    {selectedApplication.shelterName}
                  </Descriptions.Item>
                  <Descriptions.Item label="申请时间">
                    {formatDate(selectedApplication.submittedAt)}
                  </Descriptions.Item>
                  <Descriptions.Item label="住房类型" span={2}>
                    <Tag color="blue">公寓</Tag>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      三室一厅，有阳台
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="养宠经验" span={2}>
                    <Tag color="green">经验丰富</Tag>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      有5年养猫经验，现在家中有一只猫
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="是否有小孩" span={2}>
                    <Tag>有小孩</Tag>
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      6岁小女孩，喜欢小动物
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="作息时间" span={2}>
                    <Text type="secondary">朝九晚五，周末休息，每天有充足时间陪伴宠物</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="领养动机" span={2}>
                    <Text type="secondary">女儿一直想要一只宠物，家中已有一只猫，想再养一只作伴。家庭成员都很喜欢小动物，承诺会好好照顾。</Text>
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>

              <TabPane tab="申请进度" key="progress">
                <Timeline
                  mode="left"
                  items={mockProgress.map((item, index) => ({
                    color: item.status === 'error' ? 'red' :
                           item.status === 'finish' ? 'green' :
                           item.status === 'process' ? 'blue' : 'gray',
                    dot: item.status === 'process' ?
                      <ClockCircleOutlined style={{ fontSize: 16 }} /> : undefined,
                    children: (
                      <div style={{ padding: '4px 0' }}>
                        <Text strong>{item.title}</Text>
                        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                          {item.time}
                        </Text>
                        <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                          {item.description}
                        </Text>
                      </div>
                    )
                  }))}
                />
              </TabPane>

              <TabPane tab="匹配分析" key="matching">
                <Card
                  style={{ borderRadius: 12, border: 'none' }}
                  bodyStyle={{ padding: 16 }}
                >
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 8 }}>
                        <Text>住房类型</Text>
                        <Progress
                          percent={85}
                          strokeColor="#1890FF"
                          format={() => '85分 (适合)'}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          公寓有阳台，空间充足
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 8 }}>
                        <Text>养宠经验</Text>
                        <Progress
                          percent={100}
                          strokeColor="#52C41A"
                          format={() => '100分 (非常适合)'}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          5年经验，家中已有宠物
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 8 }}>
                        <Text>小孩情况</Text>
                        <Progress
                          percent={80}
                          strokeColor="#FAAD14"
                          format={() => '80分 (需注意)'}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          有6岁小孩，需指导正确互动
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 8 }}>
                        <Text>其他宠物</Text>
                        <Progress
                          percent={75}
                          strokeColor="#FAAD14"
                          format={() => '75分 (可接受)'}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          家中有一只猫，需观察相处情况
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 8 }}>
                        <Text>作息时间</Text>
                        <Progress
                          percent={90}
                          strokeColor="#52C41A"
                          format={() => '90分 (充足)'}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          时间充裕，能充分陪伴
                        </Text>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 8 }}>
                        <Text>领养动机</Text>
                        <Progress
                          percent={95}
                          strokeColor="#52C41A"
                          format={() => '95分 (非常合适)'}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          动机真诚，准备充分
                        </Text>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </TabPane>
            </Tabs>

            {renderActionButtons()}
          </>
        )}
      </Modal>

      <Modal
        title={
          <span>
            <CalendarOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
            安排家访
          </span>
        }
        open={homeVisitVisible}
        onCancel={() => setHomeVisitVisible(false)}
        onOk={handleSubmitHomeVisit}
        okText="确认安排"
      >
        <Form form={homeVisitForm} layout="vertical">
          <Form.Item
            name="homeVisitDate"
            label="家访日期和时间"
            rules={[{ required: true, message: '请选择家访时间' }]}
          >
            <DatePicker
              showTime
              style={{ width: '100%' }}
              placeholder="请选择家访时间"
              disabledDate={(current) => current && current < dayjs().startOf('day')}
            />
          </Form.Item>
          <Form.Item
            name="homeVisitAddress"
            label="家访地址"
            rules={[{ required: true, message: '请输入家访地址' }]}
          >
            <TextArea
              placeholder="请输入领养人详细住址"
              rows={2}
              defaultValue="北京市朝阳区XX小区XX号楼XX单元XX室"
            />
          </Form.Item>
          <Form.Item
            name="contactPhone"
            label="联系人电话"
            rules={[{ required: true, message: '请输入联系人电话' }]}
          >
            <Input
              placeholder="请输入联系人电话"
              defaultValue="13800138001"
            />
          </Form.Item>
          <Form.Item
            name="notes"
            label="备注"
          >
            <TextArea
              placeholder="请输入家访注意事项或其他备注"
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <span>
            <QuestionCircleOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
            审核结果
          </span>
        }
        open={reviewVisible}
        onCancel={() => setReviewVisible(false)}
        onOk={handleSubmitReview}
        okText="确认提交"
      >
        <Form form={reviewForm} layout="vertical">
          <Form.Item
            name="approved"
            label="审核结果"
          >
            <Radio.Group>
              <Radio value={true} style={{ color: '#52C41A' }}>
                <CheckOutlined /> 批准领养
              </Radio>
              <Radio value={false} style={{ color: '#FF4D4F', marginLeft: 16 }}>
                <CloseOutlined /> 拒绝申请
              </Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="reviewComment"
            label="审核意见"
            rules={[{ required: true, message: '请输入审核意见' }]}
          >
            <TextArea
              placeholder="请详细说明审核意见..."
              rows={4}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
