import { useEffect, useState } from 'react';
import {
  Row, Col, Card, Statistic, Progress, Table, Tag, Space, Button,
  Select, DatePicker, Empty, List, Calendar, Badge
} from 'antd';
import {
  PlusOutlined, CameraOutlined, FileTextOutlined,
  TeamOutlined, DollarOutlined, CheckCircleOutlined, ClockCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { projectApi, callSheetApi, sceneApi, expenseApi, notificationApi } from '../services/api';
import type { Project, CallSheet, Scene, Expense, Notification } from '../types';
import { useNavigate } from 'react-router-dom';

const stageText: Record<string, string> = {
  preparation: '筹备期',
  shooting: '拍摄中',
  post_production: '后期制作',
  completed: '已完成'
};

const statusColor: Record<string, string> = {
  active: 'green',
  paused: 'orange',
  archived: 'default'
};

const sceneStatusText: Record<string, string> = {
  not_started: '未开始',
  scheduled: '已排期',
  in_progress: '进行中',
  partially_shot: '部分拍摄',
  completed: '已完成',
  on_hold: '暂停',
  cancelled: '取消'
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [callSheets, setCallSheets] = useState<CallSheet[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      loadProjectDashboard();
    }
  }, [selectedProjectId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [proj, cs, sc, ex, notif] = await Promise.all([
        projectApi.list({ status: 'active' }),
        callSheetApi.list({ dateFrom: dayjs().subtract(7, 'day').format('YYYY-MM-DD') }),
        sceneApi.list(),
        expenseApi.list({ dateFrom: dayjs().subtract(30, 'day').format('YYYY-MM-DD') }),
        notificationApi.list({})
      ]);
      setProjects(proj);
      setCallSheets(cs);
      setScenes(sc);
      setExpenses(ex);
      setNotifications(notif.slice(0, 10));
      if (proj.length > 0) setSelectedProjectId(proj[0]._id);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadProjectDashboard = async () => {
    try {
      const data = await projectApi.dashboard(selectedProjectId);
      setDashboard(data);
    } catch (e) {
      console.error(e);
    }
  };

  const totalSpent = expenses.filter(e => ['approved', 'paid'].includes(e.status))
    .reduce((sum, e) => sum + e.amount, 0);

  const todayCallSheets = callSheets.filter(cs =>
    dayjs(cs.shootDate).isSame(dayjs(), 'day')
  );

  const upcomingCallSheets = callSheets.filter(cs =>
    dayjs(cs.shootDate).isAfter(dayjs(), 'day')
  ).slice(0, 5);

  const pendingExpenses = expenses.filter(e => e.status === 'pending_approval').length;

  const calendarCellRender = (value: dayjs.Dayjs) => {
    const listData = callSheets.filter(cs => dayjs(cs.shootDate).isSame(value, 'day'));
    if (listData.length === 0) return null;
    return (
      <ul className="events" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {listData.map(item => (
          <li key={item._id}>
            <Badge status={item.status === 'completed' ? 'success' : item.status === 'published' ? 'processing' : 'default'} text={item.title} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={6}>
          <Card>
            <Statistic
              title="活跃项目"
              value={projects.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card>
            <Statistic
              title="今日通告"
              value={todayCallSheets.length}
              prefix={<Calendar />}
              valueStyle={{ color: '#52c41a' }}
              suffix={todayCallSheets.length > 0 && (
                <Tag color="green" style={{ marginLeft: 8 }}>进行中</Tag>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card>
            <Statistic
              title="待审批费用"
              value={pendingExpenses}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#faad14' }}
              onClick={() => navigate('/expenses')}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card>
            <Statistic
              title="本月支出(¥)"
              value={totalSpent}
              precision={0}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title="项目进度总览"
            extra={
              <Space>
                <Select
                  style={{ width: 200 }}
                  placeholder="选择项目"
                  value={selectedProjectId}
                  onChange={setSelectedProjectId}
                  options={projects.map(p => ({ label: p.title, value: p._id }))}
                />
                <Button type="primary" icon={<PlusOutlined />} size="small">新建项目</Button>
              </Space>
            }
          >
            {dashboard ? (
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Card size="small">
                      <Statistic title="总场次数" value={dashboard.totalScenes} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card size="small">
                      <Statistic title="已完成场次" value={dashboard.completedScenes} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card size="small">
                      <Statistic title="拍摄天数" value={dashboard.totalCallSheets} />
                    </Card>
                  </Col>
                </Row>
                <div>
                  <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                    <span>拍摄完成度</span>
                    <span style={{ fontWeight: 600 }}>{dashboard.progressPercent}%</span>
                  </div>
                  <Progress percent={dashboard.progressPercent} strokeColor={{ from: '#108ee9', to: '#87d068' }} />
                </div>
                <div>
                  <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                    <span>预算使用</span>
                    <span style={{ fontWeight: 600 }}>¥{dashboard.totalSpent.toLocaleString()}</span>
                  </div>
                </div>
              </Space>
            ) : (
              <Empty description="选择项目查看详情" />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="即将到来的通告">
            {upcomingCallSheets.length > 0 ? (
              <List
                itemLayout="horizontal"
                dataSource={upcomingCallSheets}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button type="link" size="small" onClick={() => navigate(`/call-sheets/${item._id}`)}>
                        查看
                      </Button>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<ClockCircleOutlined style={{ fontSize: 24, color: '#1677ff' }} />}
                      title={<a onClick={() => navigate(`/call-sheets/${item._id}`)}>{item.title}</a>}
                      description={
                        <Space>
                          <Tag color="blue">Day {item.dayNumber}</Tag>
                          <span>{dayjs(item.shootDate).format('YYYY-MM-DD')}</span>
                          <span>{item.location?.name || '场地待定'}</span>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无即将到来的通告" />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="拍摄日历">
            <Calendar cellRender={calendarCellRender} fullscreen={false} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title="通知中心"
            extra={<Button type="link" size="small" onClick={() => navigate('/notifications')}>查看全部</Button>}
          >
            {notifications.length > 0 ? (
              <List
                dataSource={notifications}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Tag color={
                          item.priority === 'urgent' ? 'red' :
                          item.priority === 'high' ? 'orange' : 'blue'
                        } style={{ fontSize: 14, padding: '4px 12px' }}>
                          {item.priority === 'urgent' ? '紧急' : item.priority === 'high' ? '重要' : '普通'}
                        </Tag>
                      }
                      title={item.title}
                      description={
                        <Space>
                          <span>{dayjs(item.createdAt).format('MM-DD HH:mm')}</span>
                          {item.content && <span style={{ color: '#888' }}>{item.content.slice(0, 50)}</span>}
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无通知" />
            )}
          </Card>
        </Col>
      </Row>

      <Card title="最近场次状态">
        <Table
          size="small"
          loading={loading}
          dataSource={scenes.slice(0, 8)}
          rowKey="_id"
          pagination={false}
          columns={[
            { title: '场次号', dataIndex: 'sceneNumber', width: 100 },
            { title: '集数', dataIndex: 'episodeNumber', width: 80 },
            { title: '概要', dataIndex: 'summary', ellipsis: true },
            { title: '场景', dataIndex: ['location', 'name'], width: 120 },
            {
              title: '时段',
              dataIndex: 'timeOfDay',
              width: 80,
              render: (t) => ({ day: '日', night: '夜', dawn: '晨', dusk: '昏', any: '任意' }[t] || t)
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 100,
              render: (s) => <Tag color={s === 'completed' ? 'green' : s === 'in_progress' ? 'blue' : s === 'cancelled' ? 'red' : 'default'}>
                {sceneStatusText[s] || s}
              </Tag>
            },
            {
              title: '操作',
              width: 120,
              render: (_, r) => (
                <Space>
                  <Button size="small" onClick={() => navigate('/shoot-logs')}>场记</Button>
                </Space>
              )
            }
          ]}
        />
      </Card>
    </Space>
  );
}
