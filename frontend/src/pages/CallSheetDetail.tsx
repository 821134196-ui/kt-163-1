import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Row, Col, Descriptions, Tag, List, Table, Button, Space,
  Divider, Typography, Empty, Badge, App
} from 'antd';
import {
  ArrowLeftOutlined, EnvironmentOutlined, CalendarOutlined,
  TeamOutlined, CloudOutlined, ToolOutlined, GiftOutlined,
  EditOutlined, SendOutlined, PrinterOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { callSheetApi, shootLogApi } from '../services/api';
import type { CallSheet, ShootLog } from '../types';

const { Title, Text } = Typography;

const sceneStatusColor: Record<string, string> = {
  scheduled: 'default',
  in_progress: 'processing',
  completed: 'success',
  skipped: 'warning',
  delayed: 'error'
};

const sceneStatusText: Record<string, string> = {
  scheduled: '待拍摄',
  in_progress: '拍摄中',
  completed: '已完成',
  skipped: '跳过',
  delayed: '延期'
};

export default function CallSheetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const [callSheet, setCallSheet] = useState<CallSheet | null>(null);
  const [shootLogs, setShootLogs] = useState<ShootLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) loadData(id);
  }, [id]);

  const loadData = async (id: string) => {
    setLoading(true);
    try {
      const [cs, logs] = await Promise.all([
        callSheetApi.get(id),
        shootLogApi.list({ callSheetId: id })
      ]);
      setCallSheet(cs);
      setShootLogs(logs);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = () => {
    if (!id) return;
    modal.confirm({
      title: '确认发布此通告单？',
      content: '发布后将向剧组相关人员推送通知。',
      onOk: async () => {
        await callSheetApi.publish(id);
        message.success('通告单已发布');
        loadData(id);
      }
    });
  };

  if (!callSheet) return <Empty description="加载中..." />;

  const weatherText: Record<string, string> = {
    sunny: '晴',
    cloudy: '多云',
    rainy: '雨',
    snowy: '雪',
    foggy: '雾',
    windy: '风',
    unknown: '待定'
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
          <Title level={3} style={{ margin: 0 }}>
            {callSheet.title}
            <Tag color={callSheet.status === 'published' ? 'blue' : callSheet.status === 'completed' ? 'green' : 'default'} style={{ marginLeft: 12 }}>
              {({ draft: '草稿', published: '已发布', in_progress: '进行中', completed: '已完成', cancelled: '已取消' } as any)[callSheet.status]}
            </Tag>
          </Title>
        </Space>
        <Space>
          {callSheet.status === 'draft' && (
            <Button type="primary" icon={<SendOutlined />} onClick={handlePublish}>
              发布通告
            </Button>
          )}
          <Button icon={<EditOutlined />}>编辑</Button>
          <Button icon={<PrinterOutlined />}>打印</Button>
        </Space>
      </div>

      <Card>
        <Row gutter={[24, 16]}>
          <Col xs={24} md={8}>
            <Descriptions column={1} size="small" title="基本信息">
              <Descriptions.Item label="拍摄日期">
                <Space>
                  <CalendarOutlined />
                  {dayjs(callSheet.shootDate).format('YYYY年MM月DD日 dddd')}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="拍摄天数">Day {callSheet.dayNumber}{callSheet.shootingDay ? ` / ${callSheet.shootingDay}` : ''}</Descriptions.Item>
              <Descriptions.Item label="天气">
                <Space>
                  <CloudOutlined />
                  {weatherText[callSheet.weather?.condition || 'unknown'] || '待定'}
                  {callSheet.weather?.temperatureHigh !== undefined && (
                    <Text type="secondary">
                      {callSheet.weather.temperatureLow}° ~ {callSheet.weather.temperatureHigh}°
                    </Text>
                  )}
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col xs={24} md={8}>
            <Descriptions column={1} size="small" title="集合信息">
              <Descriptions.Item label="大队集合">
                <Badge status="processing" text={callSheet.unitBaseCall || '待定'} />
              </Descriptions.Item>
              <Descriptions.Item label="用餐时间">{callSheet.mealBreak || '-'}</Descriptions.Item>
              <Descriptions.Item label="场地">
                <Space>
                  <EnvironmentOutlined />
                  {callSheet.location?.name || '待定'}
                </Space>
              </Descriptions.Item>
            </Descriptions>
            {callSheet.location?.address && (
              <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                📍 {callSheet.location.address}
              </Text>
            )}
            {callSheet.location?.parkingInfo && (
              <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                🅿️ {callSheet.location.parkingInfo}
              </Text>
            )}
          </Col>
          <Col xs={24} md={8}>
            <Descriptions column={1} size="small" title="团队信息">
              <Descriptions.Item label="主创人数">{callSheet.callTimes?.length || 0}</Descriptions.Item>
              <Descriptions.Item label="场次数">{callSheet.scenes?.length || 0}</Descriptions.Item>
              <Descriptions.Item label="器材/道具">
                {(callSheet.equipment?.length || 0) + (callSheet.props?.length || 0)} 项
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>

        {callSheet.specialNotes && (
          <>
            <Divider />
            <div>
              <Text strong>📝 特别说明：</Text>
              <Text style={{ marginLeft: 8 }}>{callSheet.specialNotes}</Text>
            </div>
          </>
        )}
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="🎬 拍摄场次顺序" extra={<Text type="secondary">共 {callSheet.scenes?.length || 0} 场</Text>}>
            <Table
              size="small"
              dataSource={callSheet.scenes || []}
              rowKey={(r, i) => `${r.sceneId}-${i}`}
              pagination={false}
              columns={[
                { title: '顺序', dataIndex: 'shootOrder', width: 60 },
                { title: '场次号', dataIndex: 'sceneNumber', width: 90 },
                { title: '内容', dataIndex: 'description', ellipsis: true },
                {
                  title: '预计时长',
                  dataIndex: 'estimatedDuration',
                  width: 100,
                  render: (v) => v ? `${v}分钟` : '-'
                },
                {
                  title: '状态',
                  dataIndex: 'status',
                  width: 100,
                  render: (s) => <Tag color={sceneStatusColor[s]}>{sceneStatusText[s]}</Tag>
                },
                {
                  title: '操作',
                  width: 100,
                  render: (_, r) => (
                    <Button
                      size="small"
                      type="link"
                      onClick={() => navigate(`/shoot-logs?callSheetId=${callSheet._id}&sceneId=${typeof r.sceneId === 'string' ? r.sceneId : r.sceneId._id}`)}
                    >
                      场记
                    </Button>
                  )
                }
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="⏰ 集合时间表 (Call Times)" extra={<TeamOutlined />}>
            {callSheet.callTimes && callSheet.callTimes.length > 0 ? (
              <List
                size="small"
                dataSource={callSheet.callTimes}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: 40, height: 40, borderRadius: 20,
                          background: '#e6f4ff', color: '#1677ff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 600
                        }}>
                          {item.callTime?.slice(0, 5)}
                        </div>
                      }
                      title={item.role}
                      description={item.name}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无集合时间安排" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="🎥 器材清单" extra={<ToolOutlined />}>
            {callSheet.equipment && callSheet.equipment.length > 0 ? (
              <List
                size="small"
                dataSource={callSheet.equipment}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={item.name}
                      description={item.notes}
                    />
                    <Tag color="blue">x{item.quantity}</Tag>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="无器材" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="🎭 道具清单" extra={<GiftOutlined />}>
            {callSheet.props && callSheet.props.length > 0 ? (
              <List
                size="small"
                dataSource={callSheet.props}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={item.name}
                      description={item.responsible ? `负责人：${item.responsible}` : ''}
                    />
                    <Tag color="purple">x{item.quantity}</Tag>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="无道具" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
      </Row>

      <Card title="📋 今日场记记录" extra={<Text type="secondary">{shootLogs.length} 条记录</Text>}>
        <Table
          size="small"
          dataSource={shootLogs}
          rowKey="_id"
          pagination={false}
          columns={[
            { title: '场次', dataIndex: 'sceneId', render: (s) => typeof s === 'string' ? s : s.sceneNumber },
            { title: '镜号', dataIndex: 'shotNumber' },
            { title: '条数', dataIndex: 'takes', render: (t) => t?.length || 0 },
            { title: '最佳条', dataIndex: 'bestTake', render: (v) => v || '-' },
            {
              title: '进度',
              dataIndex: 'progress',
              render: (p) => <Tag color={p === 'completed' ? 'green' : p === 'shooting' ? 'blue' : p === 'delayed' ? 'red' : 'default'}>
                {({ not_started: '未开始', setting_up: '布光中', shooting: '拍摄中', reviewing: '回看', completed: '完成', delayed: '延期', paused: '暂停' } as any)[p]}
              </Tag>
            },
            {
              title: '操作',
              render: (_, r) => (
                <Button size="small" type="link" onClick={() => navigate(`/shoot-logs?id=${r._id}`)}>详情</Button>
              )
            }
          ]}
        />
      </Card>
    </Space>
  );
}
