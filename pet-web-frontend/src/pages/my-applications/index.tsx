import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Timeline,
  Descriptions,
  Divider,
  Empty,
  Skeleton,
  Space,
  List,
  Avatar,
  Badge,
  Modal,
  message
} from 'antd'
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  HomeOutlined,
  EyeOutlined,
  PlusOutlined,
  CalendarOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ApplicationStatus,
  FollowUpType,
  PetStatusAfterAdoption,
  ApplicationResponseDTO,
  FollowUpResponseDTO,
  ApplicationProgressDTO,
  ProgressTimelineItem,
  ApplicationStatusLabel,
  FollowUpTypeLabel,
  PetStatusAfterAdoptionLabel
} from '@/types'
import { useUserStore, selectIsAuthenticated } from '@/store/userStore'

const { Title, Text, Paragraph } = Typography
const { Step } = Timeline

interface ApplicationWithFollowUps extends ApplicationResponseDTO {
  followUps?: FollowUpResponseDTO[]
}

const mockApplications: ApplicationWithFollowUps[] = [
  {
    id: 1,
    petId: 1,
    petName: '小白',
    petMainImage: 'https://loremflickr.com/400/300/cat,kitten',
    adopterId: 1,
    adopterName: '张三',
    shelterId: 1,
    shelterName: '阳光救助站',
    status: ApplicationStatus.UNDER_REVIEW,
    applicationForm: {
      reason: '非常喜欢这只猫咪，家中环境适合养猫',
      housingCondition: '公寓，有阳台'
    },
    createdAt: '2024-03-15T10:00:00Z'
  },
  {
    id: 2,
    petId: 2,
    petName: '旺财',
    petMainImage: 'https://loremflickr.com/400/300/dog,golden',
    adopterId: 1,
    adopterName: '张三',
    shelterId: 1,
    shelterName: '阳光救助站',
    status: ApplicationStatus.ADOPTED,
    applicationForm: {
      reason: '家中有院子，适合养大型犬',
      housingCondition: '独栋房屋，有大院子'
    },
    reviewComment: '领养人条件优秀，家中环境适合养金毛',
    adoptedAt: '2024-03-20T14:00:00Z',
    createdAt: '2024-03-10T10:00:00Z',
    followUps: [
      {
        id: 1,
        applicationId: 2,
        followUpDate: '2024-03-27T10:00:00Z',
        followUpType: FollowUpType.PHONE,
        petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
        notes: '电话回访，宠物适应良好，饮食正常，精神状态好。',
        images: [],
        isScheduled: false,
        createdAt: '2024-03-27T10:00:00Z'
      },
      {
        id: 2,
        applicationId: 2,
        followUpDate: '2024-04-20T10:00:00Z',
        followUpType: FollowUpType.HOME_VISIT,
        petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
        notes: '家访回访，宠物生活环境良好，与领养人关系亲密。',
        images: ['https://loremflickr.com/400/300/dog,home'],
        isScheduled: false,
        createdAt: '2024-04-20T10:00:00Z'
      },
      {
        id: 3,
        applicationId: 2,
        followUpDate: '2024-06-20T10:00:00Z',
        followUpType: FollowUpType.PHOTO_UPDATE,
        petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
        notes: '照片回访，宠物状态很好，已经完全适应新家。',
        images: [
          'https://loremflickr.com/400/300/dog,happy',
          'https://loremflickr.com/400/300/dog,play'
        ],
        isScheduled: false,
        createdAt: '2024-06-20T10:00:00Z'
      }
    ]
  },
  {
    id: 3,
    petId: 3,
    petName: '花花',
    petMainImage: 'https://loremflickr.com/400/300/cat,cute',
    adopterId: 1,
    adopterName: '张三',
    shelterId: 2,
    shelterName: '爱心救助站',
    status: ApplicationStatus.REJECTED,
    applicationForm: {
      reason: '想给家里的猫咪找个伴'
    },
    reviewComment: '领养人租住的宿舍不允许养宠物，建议换房后再申请。',
    createdAt: '2024-03-05T10:00:00Z'
  }
]

const getApplicationProgress = (application: ApplicationResponseDTO): ApplicationProgressDTO => {
  const timeline: ProgressTimelineItem[] = []

  const statusOrder = [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.HOME_VISIT_SCHEDULED,
    ApplicationStatus.APPROVED,
    ApplicationStatus.ADOPTED
  ]

  const statusDescriptions: Record<ApplicationStatus, string> = {
    [ApplicationStatus.SUBMITTED]: '您的领养申请已成功提交，救助站正在查看您的资料',
    [ApplicationStatus.UNDER_REVIEW]: '救助站正在审核您的申请资料，可能会电话联系您核实信息',
    [ApplicationStatus.HOME_VISIT_SCHEDULED]: '家访时间已确定，请保持电话畅通，家访人员将按时到访',
    [ApplicationStatus.APPROVED]: '恭喜！您的申请已通过，请尽快联系救助站完成领养手续',
    [ApplicationStatus.ADOPTED]: '领养已完成！感谢您给它一个温暖的家，请配合完成后续回访',
    [ApplicationStatus.REJECTED]: '很遗憾，您的申请未通过，建议查看原因后重新申请',
    [ApplicationStatus.CANCELLED]: '申请已取消'
  }

  const currentIndex = statusOrder.indexOf(application.status)

  statusOrder.forEach((status, index) => {
    const isCompleted = index < currentIndex ||
      (index === currentIndex && application.status !== ApplicationStatus.SUBMITTED)
    const isCurrent = index === currentIndex && application.status !== ApplicationStatus.REJECTED && application.status !== ApplicationStatus.CANCELLED

    if (application.status === ApplicationStatus.REJECTED || application.status === ApplicationStatus.CANCELLED) {
      if (index < currentIndex) {
        timeline.push({
          status,
          dateTime: application.createdAt,
          description: statusDescriptions[status],
          isCompleted: true,
          isCurrent: false
        })
      } else if (index === currentIndex) {
        timeline.push({
          status: application.status,
          dateTime: application.createdAt,
          description: application.reviewComment || statusDescriptions[application.status],
          isCompleted: false,
          isCurrent: false
        })
      }
    } else {
      timeline.push({
        status,
        dateTime: application.createdAt,
        description: statusDescriptions[status],
        isCompleted: index < currentIndex,
        isCurrent: isCurrent
      })
    }
  })

  return {
    applicationId: application.id,
    petId: application.petId,
    petName: application.petName || '未知',
    currentStatus: application.status,
    currentStatusDescription: ApplicationStatusLabel[application.status],
    timeline
  }
}

const getStatusColor = (status: ApplicationStatus) => {
  switch (status) {
    case ApplicationStatus.SUBMITTED:
    case ApplicationStatus.UNDER_REVIEW:
      return 'processing'
    case ApplicationStatus.HOME_VISIT_SCHEDULED:
      return 'warning'
    case ApplicationStatus.APPROVED:
    case ApplicationStatus.ADOPTED:
      return 'success'
    case ApplicationStatus.REJECTED:
    case ApplicationStatus.CANCELLED:
      return 'error'
    default:
      return 'default'
  }
}

const getStatusIcon = (status: ApplicationStatus) => {
  switch (status) {
    case ApplicationStatus.ADOPTED:
    case ApplicationStatus.APPROVED:
      return <CheckCircleOutlined style={{ color: '#52C41A' }} />
    case ApplicationStatus.REJECTED:
    case ApplicationStatus.CANCELLED:
      return <CloseCircleOutlined style={{ color: '#FF4D4F' }} />
    default:
      return <ClockCircleOutlined style={{ color: '#1890FF' }} />
  }
}

export default function MyApplicationsPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id?: string }>()
  const isAuthenticated = useUserStore(selectIsAuthenticated)

  const [loading, setLoading] = useState(true)
  const [applications, setApplications] = useState<ApplicationWithFollowUps[]>([])
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithFollowUps | null>(null)
  const [detailModalVisible, setDetailModalVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setApplications(mockApplications)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const handleViewDetail = (application: ApplicationWithFollowUps) => {
    setSelectedApplication(application)
    setDetailModalVisible(true)
  }

  const handleAddFollowUp = (applicationId: number) => {
    navigate(`/follow-up/${applicationId}`)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (!isAuthenticated) {
    return (
      <div style={{ padding: 80, textAlign: 'center' }}>
        <Empty
          description="请先登录查看您的申请记录"
          style={{ padding: 40 }}
        >
          <Button type="primary" onClick={() => navigate('/login')}>
            去登录
          </Button>
        </Empty>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  const renderApplicationList = () => {
    if (applications.length === 0) {
      return (
        <Empty
          description="您还没有任何领养申请记录"
          style={{ padding: 80 }}
        >
          <Button
            type="primary"
            icon={<FileTextOutlined />}
            onClick={() => navigate('/pets')}
          >
            浏览宠物并申请
          </Button>
        </Empty>
      )
    }

    return (
      <List
        grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 3 }}
        dataSource={applications}
        renderItem={(application) => (
          <List.Item>
            <Card
              hoverable
              className="pet-card"
              style={{ borderRadius: 16, border: 'none' }}
              onClick={() => handleViewDetail(application)}
            >
              <div style={{ display: 'flex', marginBottom: 16 }}>
                <Avatar
                  size={80}
                  src={application.petMainImage}
                  style={{ borderRadius: 12 }}
                />
                <div style={{ marginLeft: 16, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Title level={4} style={{ margin: 0 }}>
                      {application.petName}
                    </Title>
                    <Tag color={getStatusColor(application.status)}>
                      {ApplicationStatusLabel[application.status]}
                    </Tag>
                  </div>
                  <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                    {application.shelterName}
                  </Text>
                  <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                    申请时间：{formatDate(application.createdAt)}
                  </Text>
                </div>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleViewDetail(application)
                  }}
                >
                  <EyeOutlined /> 查看详情
                </Button>
                {application.status === ApplicationStatus.ADOPTED && (
                  <Button
                    type="primary"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAddFollowUp(application.id)
                    }}
                  >
                    <PlusOutlined /> 提交回访
                  </Button>
                )}
              </div>
            </Card>
          </List.Item>
        )}
      />
    )
  }

  const renderApplicationDetail = () => {
    if (!selectedApplication) return null

    const progress = getApplicationProgress(selectedApplication)

    return (
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar src={selectedApplication.petMainImage} size={40} />
            <div>
              <Text strong style={{ fontSize: 16 }}>{selectedApplication.petName}</Text>
              <Tag color={getStatusColor(selectedApplication.status)} style={{ marginLeft: 8 }}>
                {ApplicationStatusLabel[selectedApplication.status]}
              </Tag>
            </div>
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={800}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setDetailModalVisible(false)}>关闭</Button>
            {selectedApplication.status === ApplicationStatus.ADOPTED && (
              <Button
                type="primary"
                onClick={() => {
                  setDetailModalVisible(false)
                  handleAddFollowUp(selectedApplication.id)
                }}
              >
                提交回访
              </Button>
            )}
          </div>
        }
      >
        <div style={{ marginBottom: 24 }}>
          <Title level={5}>申请进度</Title>
          <Timeline
            mode="left"
            style={{ marginTop: 16 }}
          >
            {progress.timeline.map((item, index) => (
              <Step
                key={index}
                color={item.isCompleted ? 'green' : item.isCurrent ? 'blue' : 'gray'}
                dot={item.isCurrent ? getStatusIcon(selectedApplication.status) : undefined}
              >
                <Timeline.Item>
                  <Text strong>{ApplicationStatusLabel[item.status]}</Text>
                  <Text type="secondary" style={{ display: 'block', fontSize: 12, marginTop: 4 }}>
                    {formatDate(item.dateTime)}
                  </Text>
                  <Paragraph style={{ marginTop: 8, color: '#595959' }}>
                    {item.description}
                  </Paragraph>
                </Timeline.Item>
              </Step>
            ))}
          </Timeline>
        </div>

        <Divider />

        <div style={{ marginBottom: 24 }}>
          <Title level={5}>申请详情</Title>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="宠物名称">{selectedApplication.petName}</Descriptions.Item>
            <Descriptions.Item label="救助站">{selectedApplication.shelterName}</Descriptions.Item>
            <Descriptions.Item label="申请时间">{formatDate(selectedApplication.createdAt)}</Descriptions.Item>
            <Descriptions.Item label="当前状态">
              <Tag color={getStatusColor(selectedApplication.status)}>
                {ApplicationStatusLabel[selectedApplication.status]}
              </Tag>
            </Descriptions.Item>
            {selectedApplication.reviewComment && (
              <Descriptions.Item label="审核意见" span={2}>
                {selectedApplication.reviewComment}
              </Descriptions.Item>
            )}
            {selectedApplication.adoptedAt && (
              <Descriptions.Item label="领养完成时间" span={2}>
                {formatDate(selectedApplication.adoptedAt)}
              </Descriptions.Item>
            )}
          </Descriptions>
        </div>

        {selectedApplication.followUps && selectedApplication.followUps.length > 0 && (
          <div>
            <Divider />
            <Title level={5}>回访记录</Title>
            <List
              dataSource={selectedApplication.followUps}
              renderItem={(followUp) => (
                <List.Item>
                  <Card size="small" style={{ width: '100%', borderRadius: 12, border: 'none', background: '#FAFAFA' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Space>
                        <CalendarOutlined style={{ color: '#FF6B6B' }} />
                        <Text strong>{formatDate(followUp.followUpDate)}</Text>
                        <Tag color="blue">{FollowUpTypeLabel[followUp.followUpType]}</Tag>
                      </Space>
                      <Tag color={followUp.petStatus === PetStatusAfterAdoption.ADJUSTING_WELL ? 'success' : 'warning'}>
                        {PetStatusAfterAdoptionLabel[followUp.petStatus]}
                      </Tag>
                    </div>
                    {followUp.notes && (
                      <Paragraph style={{ margin: 0, color: '#595959' }}>
                        {followUp.notes}
                      </Paragraph>
                    )}
                    {followUp.images && followUp.images.length > 0 && (
                      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {followUp.images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`回访照片${idx + 1}`}
                            style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8 }}
                          />
                        ))}
                      </div>
                    )}
                  </Card>
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>
    )
  }

  return (
    <div className="animate-fade-in">
      <div
        style={{
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
          borderRadius: 16,
          padding: '32px',
          marginBottom: 24
        }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2} style={{ color: 'white', margin: 0 }}>
              <FileTextOutlined style={{ marginRight: 8 }} />
              我的领养申请
            </Title>
            <Text
              style={{
                color: 'rgba(255,255,255,0.9)',
                display: 'block',
                marginTop: 8
              }}
            >
              查看您的领养申请进度和回访记录
            </Text>
          </Col>
          <Col>
            <Button
              type="default"
              size="large"
              icon={<HomeOutlined />}
              onClick={() => navigate('/pets')}
              style={{ height: 44, padding: '0 24px' }}
            >
              继续浏览宠物
            </Button>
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
              <Text type="secondary" style={{ fontSize: 12 }}>全部申请</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#1890FF', marginTop: 4 }}>
                {applications.length}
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
              <Text type="secondary" style={{ fontSize: 12 }}>进行中</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#FAAD14', marginTop: 4 }}>
                {applications.filter(a =>
                  a.status === ApplicationStatus.SUBMITTED ||
                  a.status === ApplicationStatus.UNDER_REVIEW ||
                  a.status === ApplicationStatus.HOME_VISIT_SCHEDULED ||
                  a.status === ApplicationStatus.APPROVED
                ).length}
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
              <Text type="secondary" style={{ fontSize: 12 }}>已完成</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#52C41A', marginTop: 4 }}>
                {applications.filter(a => a.status === ApplicationStatus.ADOPTED).length}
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
              <Text type="secondary" style={{ fontSize: 12 }}>已拒绝</Text>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#FF4D4F', marginTop: 4 }}>
                {applications.filter(a =>
                  a.status === ApplicationStatus.REJECTED ||
                  a.status === ApplicationStatus.CANCELLED
                ).length}
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {renderApplicationList()}
      {renderApplicationDetail()}
    </div>
  )
}
