import { useEffect, useState } from 'react';
import {
  Card, Row, Col, Select, List, Tag, Button, Space, Modal, Form, Input,
  App, DatePicker, Empty, Avatar, Badge, Timeline, Typography, Divider
} from 'antd';
import {
  PlusOutlined, BellOutlined, CheckCircleOutlined, SendOutlined,
  FileTextOutlined, CameraOutlined, DollarOutlined, VideoCameraOutlined,
  WarningOutlined, InfoCircleOutlined, ClockCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { notificationApi, projectApi, callSheetApi } from '../services/api';
import type { Notification, Project, CallSheet } from '../types';

const { Text, Paragraph, Title } = Typography;

const typeText: Record<string, string> = {
  callsheet_published: '通告单发布',
  callsheet_updated: '通告单更新',
  callsheet_cancelled: '通告单取消',
  scene_status_changed: '场次状态变更',
  shoot_delay: '拍摄延期',
  expense_submitted: '费用提交',
  expense_approved: '费用审批通过',
  expense_rejected: '费用驳回',
  footage_uploaded: '素材上传',
  footage_reviewed: '素材审片完成',
  tomorrow_preview: '明日预告',
  custom: '自定义通知'
};

const typeIcon: Record<string, any> = {
  callsheet_published: <FileTextOutlined />,
  callsheet_updated: <FileTextOutlined />,
  callsheet_cancelled: <FileTextOutlined />,
  scene_status_changed: <CameraOutlined />,
  shoot_delay: <WarningOutlined />,
  expense_submitted: <DollarOutlined />,
  expense_approved: <DollarOutlined />,
  expense_rejected: <DollarOutlined />,
  footage_uploaded: <VideoCameraOutlined />,
  footage_reviewed: <VideoCameraOutlined />,
  tomorrow_preview: <ClockCircleOutlined />,
  custom: <BellOutlined />
};

const typeColor: Record<string, string> = {
  callsheet_published: 'blue',
  callsheet_updated: 'cyan',
  callsheet_cancelled: 'red',
  scene_status_changed: 'purple',
  shoot_delay: 'orange',
  expense_submitted: 'gold',
  expense_approved: 'green',
  expense_rejected: 'red',
  footage_uploaded: 'geekblue',
  footage_reviewed: 'magenta',
  tomorrow_preview: 'lime',
  custom: 'default'
};

const priorityText: Record<string, string> = {
  low: '普通',
  normal: '一般',
  high: '重要',
  urgent: '紧急'
};

const priorityColor: Record<string, string> = {
  low: 'default',
  normal: 'blue',
  high: 'orange',
  urgent: 'red'
};

export default function NotificationPage() {
  const { message } = App.useApp();
  const [list, setList] = useState<Notification[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [callSheets, setCallSheets] = useState<CallSheet[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();

  useEffect(() => { loadData(); }, [filters]);
  useEffect(() => {
    projectApi.list().then(setProjects);
    callSheetApi.list().then(setCallSheets);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      setList(await notificationApi.list(filters));
    } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      await notificationApi.create({
        ...values,
        scheduledAt: values.scheduledAt?.toISOString(),
        recipients: values.recipients?.map((r: string) => ({ name: r, read: false })) || [],
        type: values.type || 'custom'
      });
      message.success('通知已创建');
      setCreateOpen(false);
      createForm.resetFields();
      loadData();
    } catch (e: any) {
      message.error(e.message || '失败');
    }
  };

  const handleSend = async (id: string) => {
    await notificationApi.send(id);
    message.success('通知已发送');
    loadData();
  };

  const handleMarkRead = async (id: string, name: string) => {
    await notificationApi.markRead(id, name);
    loadData();
  };

  const stats = {
    total: list.length,
    unread: list.filter(n => n.recipients.some(r => !r.read)).length,
    urgent: list.filter(n => n.priority === 'urgent').length,
    today: list.filter(n => dayjs(n.createdAt).isSame(dayjs(), 'day')).length
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card size="small">
            <Space>
              <Avatar style={{ background: '#1677ff' }} icon={<BellOutlined />} />
              <div>
                <div style={{ fontSize: 12, color: '#888' }}>通知总数</div>
                <div style={{ fontSize: 22, fontWeight: 600 }}>{stats.total}</div>
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Space>
              <Badge count={stats.unread}>
                <Avatar style={{ background: '#faad14' }} icon={<InfoCircleOutlined />} />
              </Badge>
              <div>
                <div style={{ fontSize: 12, color: '#888' }}>未读</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: '#faad14' }}>{stats.unread}</div>
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Space>
              <Avatar style={{ background: '#ff4d4f' }} icon={<WarningOutlined />} />
              <div>
                <div style={{ fontSize: 12, color: '#888' }}>紧急通知</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: '#ff4d4f' }}>{stats.urgent}</div>
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Space>
              <Avatar style={{ background: '#52c41a' }} icon={<CheckCircleOutlined />} />
              <div>
                <div style={{ fontSize: 12, color: '#888' }}>今日</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: '#52c41a' }}>{stats.today}</div>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card
        title="通知列表"
        extra={
          <Space>
            <Select
              style={{ width: 140 }}
              placeholder="类型筛选"
              allowClear
              onChange={(v) => setFilters({ ...filters, type: v })}
              options={Object.entries(typeText).map(([k, v]) => ({ label: v, value: k }))}
            />
            <Select
              style={{ width: 120 }}
              placeholder="优先级"
              allowClear
              onChange={(v) => setFilters({ ...filters, priority: v })}
              options={Object.entries(priorityText).map(([k, v]) => ({ label: v, value: k }))}
            />
            <Select
              style={{ width: 160 }}
              placeholder="项目筛选"
              allowClear
              onChange={(v) => setFilters({ ...filters, projectId: v })}
              options={projects.map(p => ({ label: p.title, value: p._id }))}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
              创建通知
            </Button>
          </Space>
        }
      >
        {list.length > 0 ? (
          <Timeline
            mode="left"
            items={list.map(n => ({
              color: typeColor[n.type] || 'blue',
              dot: typeIcon[n.type] || <BellOutlined />,
              children: (
                <Card
                  size="small"
                  style={{ marginBottom: 8 }}
                  title={
                    <Space>
                      <Tag color={typeColor[n.type]}>{typeText[n.type]}</Tag>
                      <Tag color={priorityColor[n.priority]}>
                        {priorityText[n.priority]}
                      </Tag>
                      <Text strong>{n.title}</Text>
                      {n.sentAt ? (
                        <Badge status="success" text="已发送" />
                      ) : (
                        <Badge status="default" text="未发送" />
                      )}
                    </Space>
                  }
                  extra={
                    <Space>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {dayjs(n.createdAt).format('MM-DD HH:mm')}
                      </Text>
                      {!n.sentAt && (
                        <Button
                          size="small"
                          type="primary"
                          icon={<SendOutlined />}
                          onClick={() => handleSend(n._id)}
                        >
                          发送
                        </Button>
                      )}
                    </Space>
                  }
                >
                  {n.content && <Paragraph style={{ margin: 0 }}>{n.content}</Paragraph>}
                  {n.recipients && n.recipients.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>接收人: </Text>
                      {n.recipients.map((r, i) => (
                        <Tag
                          key={i}
                          color={r.read ? 'green' : 'default'}
                          style={{ cursor: 'pointer' }}
                          onClick={() => !r.read && handleMarkRead(n._id, r.name)}
                        >
                          {r.name} {r.role ? `(${r.role})` : ''} {r.read ? '✓' : ''}
                        </Tag>
                      ))}
                    </div>
                  )}
                </Card>
              )
            }))}
          />
        ) : (
          <Empty description="暂无通知" />
        )}
      </Card>

      <Modal
        title="创建通知"
        open={createOpen}
        onOk={handleCreate}
        onCancel={() => setCreateOpen(false)}
        width={520}
      >
        <Form form={createForm} layout="vertical">
          <Form.Item name="projectId" label="所属项目">
            <Select
              showSearch
              allowClear
              optionFilterProp="label"
              options={projects.map(p => ({ label: p.title, value: p._id }))}
            />
          </Form.Item>
          <Form.Item name="callSheetId" label="关联通告单">
            <Select
              showSearch
              allowClear
              optionFilterProp="label"
              options={callSheets.map(cs => ({
                label: `Day ${cs.dayNumber} ${dayjs(cs.shootDate).format('MM-DD')}`,
                value: cs._id
              }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="type" label="通知类型" initialValue="custom">
                <Select options={Object.entries(typeText).map(([k, v]) => ({ label: v, value: k }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="优先级" initialValue="normal">
                <Select options={Object.entries(priorityText).map(([k, v]) => ({ label: v, value: k }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="title" label="通知标题" rules={[{ required: true }]}>
            <Input placeholder="请输入通知标题" />
          </Form.Item>
          <Form.Item name="content" label="通知内容">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="recipients" label="接收人">
            <Select
              mode="tags"
              placeholder="输入姓名后回车"
              style={{ width: '100%' }}
              options={['制片人', '导演', '摄影指导', '场记', '录音师', '美术指导'].map(n => ({ label: n, value: n }))}
            />
          </Form.Item>
          <Form.Item name="scheduledAt" label="定时发送">
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="createdBy" label="创建人">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
