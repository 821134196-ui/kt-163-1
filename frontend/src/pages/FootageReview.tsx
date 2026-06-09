import { useEffect, useState } from 'react';
import {
  Card, Row, Col, Select, Table, Tag, Button, Space, Modal, Form, Input,
  App, List, Avatar, Rate, Drawer, Descriptions, Empty, Upload, Progress,
  InputNumber, Tag as AntTag, Typography, Divider, Image, Comment
} from 'antd';
import {
  PlusOutlined, UploadOutlined, StarOutlined, PlayCircleOutlined,
  EyeOutlined, EditOutlined, MessageOutlined, CheckCircleOutlined,
  CloseCircleOutlined, FolderOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { footageApi, sceneApi, projectApi, shootLogApi } from '../services/api';
import type { Footage, Scene, Project, ShootLog } from '../types';

const { Text, Paragraph } = Typography;

const statusText: Record<string, string> = {
  uploading: '上传中',
  processing: '处理中',
  ready: '待审',
  reviewing: '审片中',
  approved: '已通过',
  rejected: '已打回',
  archived: '已归档'
};

const statusColor: Record<string, string> = {
  uploading: 'processing',
  processing: 'processing',
  ready: 'blue',
  reviewing: 'purple',
  approved: 'success',
  rejected: 'error',
  archived: 'default'
};

const fileTypeIcon: Record<string, any> = {
  video: <PlayCircleOutlined style={{ fontSize: 32, color: '#1677ff' }} />,
  audio: <PlayCircleOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
  image: <EyeOutlined style={{ fontSize: 32, color: '#722ed1' }} />,
  document: <FolderOutlined style={{ fontSize: 32, color: '#faad14' }} />,
  other: <FolderOutlined style={{ fontSize: 32, color: '#999' }} />
};

const colorPalette = ['magenta', 'red', 'volcano', 'orange', 'gold', 'lime', 'green', 'cyan', 'blue', 'geekblue', 'purple'];

export default function FootageReview() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Footage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [shootLogs, setShootLogs] = useState<ShootLog[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [currentFootage, setCurrentFootage] = useState<Footage | null>(null);
  const [createForm] = Form.useForm();
  const [reviewForm] = Form.useForm();

  useEffect(() => { loadData(); }, [filters]);
  useEffect(() => {
    projectApi.list().then(setProjects);
    sceneApi.list().then(setScenes);
    shootLogApi.list().then(setShootLogs);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      setList(await footageApi.list(filters));
    } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      await footageApi.create({
        ...values,
        tags: values.tags || [],
        clipTags: [],
        reviewNotes: [],
        uploadedAt: new Date().toISOString()
      });
      message.success('素材已录入');
      setCreateOpen(false);
      createForm.resetFields();
      loadData();
    } catch (e: any) {
      message.error(e.message || '失败');
    }
  };

  const handleAddReview = async () => {
    if (!currentFootage) return;
    try {
      const values = await reviewForm.validateFields();
      await footageApi.addReview(currentFootage._id, {
        ...values,
        createdAt: new Date().toISOString()
      });
      message.success('审片意见已提交');
      setReviewOpen(false);
      reviewForm.resetFields();
      loadData();
      const updated = await footageApi.get(currentFootage._id);
      setCurrentFootage(updated);
    } catch (e: any) {
      message.error(e.message || '失败');
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    await footageApi.updateStatus(id, status);
    message.success('状态已更新');
    loadData();
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title="素材审片"
        extra={
          <Space>
            <Select
              style={{ width: 160 }}
              placeholder="项目筛选"
              allowClear
              onChange={(v) => setFilters({ ...filters, projectId: v })}
              options={projects.map(p => ({ label: p.title, value: p._id }))}
            />
            <Select
              style={{ width: 140 }}
              placeholder="状态筛选"
              allowClear
              onChange={(v) => setFilters({ ...filters, status: v })}
              options={Object.entries(statusText).map(([k, v]) => ({ label: v, value: k }))}
            />
            <Select
              style={{ width: 120 }}
              placeholder="类型"
              allowClear
              onChange={(v) => setFilters({ ...filters, isRoughCut: v === 'rough' ? 'true' : undefined })}
              options={[
                { label: '拍摄素材', value: 'raw' },
                { label: '粗剪版本', value: 'rough' }
              ]}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
              录入素材
            </Button>
          </Space>
        }
      >
        <Row gutter={[16, 16]}>
          {list.length > 0 ? list.map(item => (
            <Col xs={24} sm={12} md={8} lg={6} key={item._id}>
              <Card
                hoverable
                size="small"
                cover={
                  <div style={{
                    height: 140,
                    background: item.thumbnailUrl ? `url(${item.thumbnailUrl}) center/cover` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative'
                  }}>
                    {!item.thumbnailUrl && (
                      <div style={{ color: 'white', textAlign: 'center' }}>
                        {fileTypeIcon[item.fileType] || fileTypeIcon.other}
                        <div style={{ marginTop: 8, fontSize: 12, opacity: 0.9 }}>
                          {item.fileName}
                        </div>
                      </div>
                    )}
                    <div style={{
                      position: 'absolute', top: 8, left: 8,
                      display: 'flex', gap: 4
                    }}>
                      {item.isRoughCut && <Tag color="purple">粗剪</Tag>}
                      <Tag color={statusColor[item.status]}>{statusText[item.status]}</Tag>
                    </div>
                    {item.bestTake && (
                      <StarOutlined style={{ position: 'absolute', top: 8, right: 8, color: '#faad14' }} />
                    )}
                    {item.duration && (
                      <div style={{
                        position: 'absolute', bottom: 8, right: 8,
                        background: 'rgba(0,0,0,0.6)', color: 'white',
                        padding: '2px 6px', fontSize: 11, borderRadius: 2
                      }}>
                        {Math.floor(item.duration / 60)}:{String(item.duration % 60).padStart(2, '0')}
                      </div>
                    )}
                  </div>
                }
                actions={[
                  <EyeOutlined key="view" onClick={() => { setCurrentFootage(item); setReviewOpen(true); }} />,
                  <MessageOutlined key="review" onClick={() => { setCurrentFootage(item); setReviewOpen(true); }} />,
                  <EditOutlined key="edit" />
                ]}
              >
                <Card.Meta
                  title={<Text strong ellipsis={{ tooltip: item.fileName }}>{item.fileName}</Text>}
                  description={
                    <Space direction="vertical" size={0} style={{ width: '100%' }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.shotNumber || item.takeNumber ? `镜${item.shotNumber || ''} #${item.takeNumber || ''}` : ''}
                      </Text>
                      {item.tags && item.tags.length > 0 && (
                        <Space wrap size={4} style={{ marginTop: 4 }}>
                          {item.tags.slice(0, 3).map((t, i) => (
                            <AntTag key={i} color={colorPalette[i % colorPalette.length]} style={{ fontSize: 10 }}>
                              {t}
                            </AntTag>
                          ))}
                        </Space>
                      )}
                      <div style={{ marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {dayjs(item.uploadedAt).format('MM-DD')}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          v{item.version}
                        </Text>
                      </div>
                    </Space>
                  }
                />
              </Card>
            </Col>
          )) : (
            <Col span={24}>
              <Empty description="暂无素材数据" />
            </Col>
          )}
        </Row>
      </Card>

      <Modal
        title="录入素材"
        open={createOpen}
        onOk={handleCreate}
        onCancel={() => setCreateOpen(false)}
        width={560}
      >
        <Form form={createForm} layout="vertical">
          <Form.Item name="projectId" label="项目" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={projects.map(p => ({ label: p.title, value: p._id }))}
            />
          </Form.Item>
          <Form.Item name="sceneId" label="场次">
            <Select
              showSearch
              optionFilterProp="label"
              options={scenes.map(s => ({
                label: `${s.sceneNumber} - ${s.summary?.slice(0, 30) || ''}`,
                value: s._id
              }))}
            />
          </Form.Item>
          <Form.Item name="shootLogId" label="场记">
            <Select
              showSearch
              optionFilterProp="label"
              options={shootLogs.map(l => ({
                label: `#${l._id.slice(-6)} 镜${l.shotNumber || ''}`,
                value: l._id
              }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="fileName" label="文件名" rules={[{ required: true }]}>
                <Input placeholder="如：A001_C001_0123YZ.mov" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="fileType" label="类型" initialValue="video" rules={[{ required: true }]}>
                <Select options={[
                  { label: '视频', value: 'video' },
                  { label: '音频', value: 'audio' },
                  { label: '图片', value: 'image' },
                  { label: '文档', value: 'document' }
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="shotNumber" label="镜号">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="takeNumber" label="条号">
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="duration" label="时长(秒)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="version" label="版本号" initialValue={1}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="versionLabel" label="版本说明">
                <Input placeholder="如：粗剪v1" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isRoughCut" label="是否粗剪" valuePropName="checked">
                <Select options={[
                  { label: '否', value: false },
                  { label: '是', value: true }
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="tags" label="标签">
            <Select
              mode="tags"
              placeholder="输入标签后回车"
              style={{ width: '100%' }}
              options={['精选', '备选', 'NG', '穿帮', '待调色', '待混音'].map(t => ({ label: t, value: t }))}
            />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item label="上传文件">
            <Upload
              multiple
              beforeUpload={() => false}
              listType="picture-card"
            >
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>点击上传</div>
              </div>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title={currentFootage?.fileName || '素材审片'}
        width={720}
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        extra={
          <Space>
            <Select
              size="small"
              value={currentFootage?.status}
              onChange={(v) => handleUpdateStatus(currentFootage!._id, v)}
              options={Object.entries(statusText).map(([k, v]) => ({ label: v, value: k }))}
            />
            <Button icon={<CheckCircleOutlined />} type="primary" size="small" onClick={() => handleUpdateStatus(currentFootage!._id, 'approved')}>通过</Button>
            <Button icon={<CloseCircleOutlined />} danger size="small" onClick={() => handleUpdateStatus(currentFootage!._id, 'rejected')}>打回</Button>
          </Space>
        }
      >
        {currentFootage && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{
              width: '100%', height: 360, background: '#000',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: 18, borderRadius: 8
            }}>
              <Space direction="vertical" align="center">
                <PlayCircleOutlined style={{ fontSize: 64, opacity: 0.8 }} />
                <Text type="secondary" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  {currentFootage.fileName}
                </Text>
              </Space>
            </div>

            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="类型">
                <Tag>{({ video: '视频', audio: '音频', image: '图片', document: '文档', other: '其他' } as any)[currentFootage.fileType]}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="时长">{currentFootage.duration || '-'} 秒</Descriptions.Item>
              <Descriptions.Item label="分辨率">{currentFootage.resolution || '-'}</Descriptions.Item>
              <Descriptions.Item label="编码">{currentFootage.codec || '-'}</Descriptions.Item>
              <Descriptions.Item label="版本">v{currentFootage.version} {currentFootage.versionLabel ? `(${currentFootage.versionLabel})` : ''}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusColor[currentFootage.status]}>{statusText[currentFootage.status]}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="镜号">{currentFootage.shotNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="条号">#{currentFootage.takeNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="标签" span={2}>
                {currentFootage.tags?.map((t, i) => (
                  <AntTag key={i} color={colorPalette[i % colorPalette.length]}>{t}</AntTag>
                ))}
              </Descriptions.Item>
              <Descriptions.Item label="描述" span={2}>{currentFootage.description || '-'}</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">审片意见</Divider>

            <Card size="small" title="提交审片意见" style={{ background: '#fafafa' }}>
              <Form form={reviewForm} layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="reviewer" label="审片人" rules={[{ required: true }]}>
                      <Input placeholder="请输入姓名" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="role" label="角色">
                      <Input placeholder="如：导演、制片人" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="rating" label="评分">
                      <Rate allowHalf />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="timestamp" label="时间点">
                      <Input placeholder="如：01:23" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="comment" label="意见内容" rules={[{ required: true }]}>
                  <Input.TextArea rows={3} placeholder="请输入具体审片意见..." />
                </Form.Item>
                <Button type="primary" onClick={handleAddReview}>提交意见</Button>
              </Form>
            </Card>

            {currentFootage.reviewNotes && currentFootage.reviewNotes.length > 0 ? (
              <List
                className="comment-list"
                header={`${currentFootage.reviewNotes.length} 条审片意见`}
                itemLayout="horizontal"
                dataSource={[...currentFootage.reviewNotes].reverse()}
                renderItem={(note) => (
                  <li>
                    <Comment
                      author={
                        <Space>
                          <Text strong>{note.reviewer}</Text>
                          {note.role && <Text type="secondary">({note.role})</Text>}
                          {note.rating && <Rate disabled allowHalf value={note.rating} style={{ fontSize: 12 }} />}
                          {note.timestamp && <Tag color="blue">@{note.timestamp}</Tag>}
                        </Space>
                      }
                      avatar={<Avatar size="small">{note.reviewer?.[0] || '?'}</Avatar>}
                      content={<Paragraph style={{ marginBottom: 0 }}>{note.comment}</Paragraph>}
                      datetime={dayjs(note.createdAt).format('YYYY-MM-DD HH:mm')}
                    />
                  </li>
                )}
              />
            ) : (
              <Empty description="暂无审片意见" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Space>
        )}
      </Drawer>
    </Space>
  );
}
