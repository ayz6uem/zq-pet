import { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Typography,
  Tag,
  Form,
  Input,
  Select,
  DatePicker,
  Radio,
  Upload,
  message,
  Empty,
  Skeleton,
  Space,
  List,
  Avatar,
  Divider,
  Result,
  Descriptions
} from 'antd'
import {
  ArrowLeftOutlined,
  UploadOutlined,
  PlusOutlined,
  CameraOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  EditOutlined
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import {
  FollowUpType,
  PetStatusAfterAdoption,
  FollowUpResponseDTO,
  FollowUpCreateDTO,
  ApplicationResponseDTO,
  FollowUpTypeLabel,
  PetStatusAfterAdoptionLabel
} from '@/types'
import { useUserStore, selectIsAuthenticated } from '@/store/userStore'

const { Title, Text, Paragraph } = Typography
const { Option } = Select
const { TextArea } = Input
const { Dragger } = Upload

const mockApplication: ApplicationResponseDTO = {
  id: 2,
  petId: 2,
  petName: '旺财',
  petMainImage: 'https://loremflickr.com/400/300/dog,golden',
  adopterId: 1,
  adopterName: '张三',
  shelterId: 1,
  shelterName: '阳光救助站',
  status: 'ADOPTED' as any,
  adoptedAt: '2024-03-20T14:00:00Z',
  createdAt: '2024-03-10T10:00:00Z'
}

const mockFollowUps: FollowUpResponseDTO[] = [
  {
    id: 1,
    applicationId: 2,
    followUpDate: '2024-03-27T10:00:00Z',
    followUpType: FollowUpType.PHONE,
    petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
    notes: '电话回访，宠物适应良好，饮食正常，精神状态好。领养人表示狗狗非常活泼，每天早晚都会带出去散步。',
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
    notes: '家访回访，宠物生活环境良好，与领养人关系亲密。家中有大院子，狗狗活动空间充足。',
    images: ['https://loremflickr.com/400/300/dog,home'],
    isScheduled: false,
    createdAt: '2024-04-20T10:00:00Z'
  }
]

const mockScheduledFollowUps: FollowUpResponseDTO[] = [
  {
    id: 3,
    applicationId: 2,
    followUpDate: '2024-06-20T10:00:00Z',
    followUpType: FollowUpType.PHOTO_UPDATE,
    petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
    notes: '',
    images: [],
    isScheduled: true,
    createdAt: '2024-03-20T10:00:00Z'
  }
]

interface FollowUpFormValues {
  followUpDate: string
  followUpType: FollowUpType
  petStatus: PetStatusAfterAdoption
  notes: string
  images: string[]
}

export default function FollowUpPage() {
  const navigate = useNavigate()
  const { applicationId } = useParams<{ applicationId: string }>()
  const isAuthenticated = useUserStore(selectIsAuthenticated)

  const [loading, setLoading] = useState(true)
  const [application, setApplication] = useState<ApplicationResponseDTO | null>(null)
  const [followUps, setFollowUps] = useState<FollowUpResponseDTO[]>([])
  const [scheduledFollowUps, setScheduledFollowUps] = useState<FollowUpResponseDTO[]>([])
  const [form] = Form.useForm<FollowUpFormValues>()
  const [fileList, setFileList] = useState<any[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setApplication(mockApplication)
      setFollowUps(mockFollowUps)
      setScheduledFollowUps(mockScheduledFollowUps)
      setLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [applicationId])

  const handleSubmit = async (values: FollowUpFormValues) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      message.success('回访记录提交成功')

      const newFollowUp: FollowUpResponseDTO = {
        id: Date.now(),
        applicationId: Number(applicationId),
        followUpDate: values.followUpDate,
        followUpType: values.followUpType,
        petStatus: values.petStatus,
        notes: values.notes,
        images: fileList.map(f => f.thumbUrl || f.url || 'https://loremflickr.com/400/300/pet'),
        isScheduled: false,
        createdAt: new Date().toISOString()
      }

      setFollowUps([newFollowUp, ...followUps])
      form.resetFields()
      setFileList([])
    } catch (error) {
      message.error('提交失败，请重试')
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const uploadProps = {
    beforeUpload: () => false,
    fileList,
    onChange: ({ fileList: newFileList }: any) => {
      setFileList(newFileList)
    },
    listType: 'picture-card' as const,
    accept: 'image/*',
    maxCount: 9
  }

  if (!isAuthenticated) {
    return (
      <Result
        status="warning"
        title="请先登录"
        extra={
          <Button type="primary" onClick={() => navigate('/login')}>
            去登录
          </Button>
        }
      />
    )
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/my-applications')}
        style={{ marginBottom: 16 }}
      >
        返回我的申请
      </Button>

      {application && (
        <Card
          style={{ borderRadius: 16, border: 'none', marginBottom: 24 }}
        >
          <Row gutter={16} align="middle">
            <Col xs={24} sm={6}>
              <Avatar
                size={120}
                src={application.petMainImage}
                style={{ borderRadius: 16 }}
              />
            </Col>
            <Col xs={24} sm={18}>
              <Title level={3} style={{ margin: 0 }}>{application.petName}</Title>
              <div style={{ marginTop: 8, marginBottom: 12 }}>
                <Tag color="blue">{application.shelterName}</Tag>
                <Tag color="green">已领养</Tag>
              </div>
              <Text type="secondary">
                领养完成时间：{formatDate(application.adoptedAt || application.createdAt)}
              </Text>
            </Col>
          </Row>
        </Card>
      )}

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card
            title={
              <span>
                <CameraOutlined style={{ color: '#FF6B6B', marginRight: 8 }} />
                提交回访记录
              </span>
            }
            style={{ borderRadius: 16, border: 'none', marginBottom: 24 }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                petStatus: PetStatusAfterAdoption.ADJUSTING_WELL,
                followUpType: FollowUpType.PHOTO_UPDATE
              }}
            >
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="followUpDate"
                    label="回访日期"
                    rules={[{ required: true, message: '请选择回访日期' }]}
                  >
                    <DatePicker
                      placeholder="请选择日期"
                      style={{ width: '100%' }}
                      size="large"
                      format="YYYY-MM-DD"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="followUpType"
                    label="回访类型"
                    rules={[{ required: true, message: '请选择回访类型' }]}
                  >
                    <Radio.Group size="large">
                      <Radio value={FollowUpType.PHONE}>
                        {FollowUpTypeLabel[FollowUpType.PHONE]}
                      </Radio>
                      <Radio value={FollowUpType.HOME_VISIT}>
                        {FollowUpTypeLabel[FollowUpType.HOME_VISIT]}
                      </Radio>
                      <Radio value={FollowUpType.PHOTO_UPDATE}>
                        {FollowUpTypeLabel[FollowUpType.PHOTO_UPDATE]}
                      </Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="petStatus"
                label="宠物当前状态"
                rules={[{ required: true, message: '请选择宠物当前状态' }]}
              >
                <Radio.Group size="large">
                  <Radio value={PetStatusAfterAdoption.ADJUSTING_WELL}>
                    {PetStatusAfterAdoptionLabel[PetStatusAfterAdoption.ADJUSTING_WELL]}
                  </Radio>
                  <Radio value={PetStatusAfterAdoption.NEEDS_SUPPORT}>
                    {PetStatusAfterAdoptionLabel[PetStatusAfterAdoption.NEEDS_SUPPORT]}
                  </Radio>
                  <Radio value={PetStatusAfterAdoption.CONCERN}>
                    {PetStatusAfterAdoptionLabel[PetStatusAfterAdoption.CONCERN]}
                  </Radio>
                </Radio.Group>
              </Form.Item>

              <Form.Item
                name="notes"
                label="情况说明"
                rules={[{ required: true, message: '请填写情况说明' }]}
              >
                <TextArea
                  placeholder="请详细描述宠物当前的生活状态、饮食情况、精神状态等..."
                  rows={4}
                  size="large"
                />
              </Form.Item>

              <Form.Item label="上传照片">
                <Dragger {...uploadProps}>
                  <p className="ant-upload-drag-icon">
                    <PlusOutlined style={{ color: '#FF6B6B' }} />
                  </p>
                  <p className="ant-upload-text">点击或拖拽图片到此处上传</p>
                  <p className="ant-upload-hint">支持 JPG、PNG、GIF 格式，最多 9 张</p>
                </Dragger>
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  style={{ height: 48, padding: '0 48px' }}
                >
                  提交回访记录
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Card
            title={
              <span>
                <CalendarOutlined style={{ color: '#4ECDC4', marginRight: 8 }} />
                历史回访记录
              </span>
            }
            style={{ borderRadius: 16, border: 'none' }}
          >
            {followUps.length === 0 ? (
              <Empty description="暂无回访记录" style={{ padding: 40 }} />
            ) : (
              <List
                dataSource={followUps}
                renderItem={(followUp) => (
                  <List.Item style={{ padding: '16px 0' }}>
                    <Card
                      size="small"
                      style={{ width: '100%', borderRadius: 12, border: 'none', background: '#FAFAFA' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <Space>
                          <Text strong style={{ fontSize: 16 }}>
                            {formatDate(followUp.followUpDate)}
                          </Text>
                          <Tag color="blue">{FollowUpTypeLabel[followUp.followUpType]}</Tag>
                        </Space>
                        <Tag
                          color={followUp.petStatus === PetStatusAfterAdoption.ADJUSTING_WELL ? 'success' : 'warning'}
                          style={{ fontSize: 14, padding: '4px 12px' }}
                        >
                          {PetStatusAfterAdoptionLabel[followUp.petStatus]}
                        </Tag>
                      </div>

                      {followUp.notes && (
                        <Paragraph style={{ margin: 0, color: '#595959', lineHeight: 1.6 }}>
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
                              style={{
                                width: 120,
                                height: 80,
                                objectFit: 'cover',
                                borderRadius: 8,
                                cursor: 'pointer'
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </Card>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title={
              <span>
                <CalendarOutlined style={{ color: '#FFE66D', marginRight: 8 }} />
                计划回访
              </span>
            }
            style={{ borderRadius: 16, border: 'none', position: 'sticky', top: 88 }}
          >
            <Alert
              message="回访计划说明"
              description={
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  <li>领养后 1 周：电话回访，了解初步适应情况</li>
                  <li>领养后 1 个月：家访回访，实地查看生活环境</li>
                  <li>领养后 3 个月：照片更新，确认长期适应状态</li>
                </ul>
              }
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />

            {scheduledFollowUps.length === 0 ? (
              <Empty
                description="暂无计划回访"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                style={{ padding: 20 }}
              />
            ) : (
              <List
                dataSource={scheduledFollowUps}
                renderItem={(followUp) => (
                  <List.Item style={{ padding: '12px 0' }}>
                    <Card
                      size="small"
                      style={{
                        width: '100%',
                        borderRadius: 12,
                        border: '1px solid #FFE58F',
                        background: '#FFFBE6'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <Text strong style={{ color: '#FA8C16' }}>
                            {formatDate(followUp.followUpDate)}
                          </Text>
                          <Tag color="gold" style={{ marginLeft: 8 }}>
                            {FollowUpTypeLabel[followUp.followUpType]}
                          </Tag>
                        </div>
                        <Button
                          type="primary"
                          size="small"
                          icon={<EditOutlined />}
                        >
                          填写回访
                        </Button>
                      </div>
                    </Card>
                  </List.Item>
                )}
              />
            )}

            <Divider />

            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                如有任何问题，请及时联系救助站
              </Text>
              <div style={{ marginTop: 8 }}>
                <Button
                  type="link"
                  icon={<CheckCircleOutlined />}
                  style={{ color: '#FF6B6B' }}
                >
                  查看更多养宠小贴士
                </Button>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
