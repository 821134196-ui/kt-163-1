import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Card, Row, Col, Select, Table, Tag, Button, Space, Modal, Form, Input,
  InputNumber, App, Descriptions, List, Avatar, Badge, Progress, Timeline,
  Divider, Empty, Tooltip, Statistic, Typography
} from 'antd';
import {
  PlusOutlined, CheckCircleOutlined, EditOutlined, CameraOutlined,
  PlayCircleOutlined, ClockCircleOutlined, PauseCircleOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { shootLogApi, callSheetApi, sceneApi } from '../services/api';
import type { ShootLog, CallSheet, Scene, Take } from '../types';

const { Text } = Typography;

const progressOptions = [
  { label: '未开始', value: 'not_started', color: 'default', icon: <ClockCircleOutlined /> },
  { label: '布光中', value: 'setting_up', color: 'processing', icon: <CameraOutlined /> },
  { label: '拍摄中', value: 'shooting', color: 'blue', icon: <PlayCircleOutlined /> },
  { label: '回看', value: 'reviewing', color: 'purple', icon: <PauseCircleOutlined /> },
  { label: '已完成', value: 'completed', color: 'success', icon: <CheckCircleOutlined /> },
  { label: '延期', value: 'delayed', color: 'error', icon: <ThunderboltOutlined /> },
  { label: '暂停', value: 'paused', color: 'warning', icon: <PauseCircleOutlined /> }
];

const opinionOptions = [
  { label: 'OK (采用)', value: 'ok', color: 'green' },
  { label: 'NG (作废)', value: 'ng', color: 'red' },
  { label: 'Hold (保留)', value: 'hold', color: 'default' },
  { label: 'Print (冲印)', value: 'print', color: 'blue' }
];

export default function ShootLogPage() {
  const [searchParams] = useSearchParams();
  const { message, modal } = App.useApp();
  const [list, setList] = useState<ShootLog[]>([]);
  const [callSheets, setCallSheets] = useState<CallSheet[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [takeModalOpen, setTakeModalOpen] = useState(false);
  const [currentLog, setCurrentLog] = useState<ShootLog | null>(null);
  const [takeForm] = Form.useForm();
  const [createForm] = Form.useForm();

  useEffect(() => {
    const csId = searchParams.get('callSheetId');
    const scId = searchParams.get('sceneId');
    if (csId) setFilters(f => ({ ...f, callSheetId: csId }));
    if (scId) setFilters(f => ({ ...f, sceneId: scId }));
  }, [searchParams]);

  useEffect(() => { loadData(); }, [filters]);

  useEffect(() => {
    callSheetApi.list().then(setCallSheets);
    sceneApi.list().then(setScenes);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      setList(await shootLogApi.list(filters));
    } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      await shootLogApi.create({ ...values, takes: [], progress: 'not_started' });
      message.success('场记创建成功');
      setCreateOpen(false);
      createForm.resetFields();
      loadData();
    } catch (e: any) {
      message.error(e.message || '创建失败');
    }
  };

  const handleAddTake = async () => {
    if (!currentLog) return;
    try {
      const values = await takeForm.validateFields();
      await shootLogApi.addTake(currentLog._id, {
        ...values,
        startTime: values.startTime ? dayjs(values.startTime).toISOString() : undefined,
        endTime: values.endTime ? dayjs(values.endTime).toISOString() : undefined,
        issues: values.issues || []
      });
      message.success('条已记录');
      setTakeModalOpen(false);
      takeForm.resetFields();
      loadData();
      if (currentLog) {
        const updated = await shootLogApi.get(currentLog._id);
        setCurrentLog(updated);
      }
    } catch (e: any) {
      message.error(e.message || '失败');
    }
  };

  const handleSetBestTake = async (logId: string, takeNumber: number) => {
    await shootLogApi.setBestTake(logId, takeNumber);
    message.success('已设为最佳条');
    loadData();
    if (currentLog && currentLog._id === logId) {
      const updated = await shootLogApi.get(logId);
      setCurrentLog(updated);
    }
  };

  const handleProgressChange = async (logId: string, progress: string) => {
    await shootLogApi.updateProgress(logId, progress);
    message.success('进度已更新');
    loadData();
  };

  const takesStats = (takes: Take[]) => {
    const ok = takes.filter(t => t.directorOpinion === 'ok').length;
    const ng = takes.filter(t => t.directorOpinion === 'ng').length;
    return { ok, ng, total: takes.length };
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title="场记录入"
        extra={
          <Space>
            <Select
              style={{ width: 200 }}
              placeholder="按通告筛选"
              allowClear
              value={filters.callSheetId}
              onChange={(v) => setFilters({ ...filters, callSheetId: v })}
              options={callSheets.map(cs => ({
                label: `Day ${cs.dayNumber} - ${dayjs(cs.shootDate).format('MM-DD')} ${cs.title}`,
                value: cs._id
              }))}
            />
            <Select
              style={{ width: 160 }}
              placeholder="按场次筛选"
              allowClear
              value={filters.sceneId}
              onChange={(v) => setFilters({ ...filters, sceneId: v })}
              options={scenes.map(s => ({
                label: `${s.sceneNumber} - ${s.summary?.slice(0, 20) || ''}`,
                value: s._id
              }))}
            />
            <Select
              style={{ width: 120 }}
              placeholder="进度状态"
              allowClear
              onChange={(v) => setFilters({ ...filters, progress: v })}
              options={progressOptions.map(p => ({ label: p.label, value: p.value }))}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
              新建场记
            </Button>
          </Space>
        }
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="_id"
          expandable={{
            expandedRowRender: (record) => {
              const stats = takesStats(record.takes);
              return (
                <Card size="small" title={`Take 记录 (共 ${stats.total} 条, OK: ${stats.ok}, NG: ${stats.ng})`}>
                  {record.takes.length > 0 ? (
                    <List
                      grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
                      dataSource={record.takes}
                      renderItem={(take) => (
                        <List.Item>
                          <Card
                            size="small"
                            hoverable
                            style={{
                              borderColor: take.selected ? '#52c41a' : undefined,
                              boxShadow: take.selected ? '0 0 0 2px #52c41a' : undefined
                            }}
                            title={
                              <Space>
                                <Avatar style={{ backgroundColor: take.selected ? '#52c41a' : '#1677ff' }}>
                                  {take.takeNumber}
                                </Avatar>
                                <span>Take {take.takeNumber}</span>
                                {take.selected && <Badge status="success" text="最佳" />}
                              </Space>
                            }
                            extra={
                              !take.selected && (
                                <Button
                                  size="small"
                                  type="link"
                                  icon={<CheckCircleOutlined />}
                                  onClick={() => handleSetBestTake(record._id, take.takeNumber)}
                                >
                                  设为最佳
                                </Button>
                              )
                            }
                          >
                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                              <Space wrap>
                                <Tag color={opinionOptions.find(o => o.value === take.directorOpinion)?.color}>
                                  导: {opinionOptions.find(o => o.value === take.directorOpinion)?.label}
                                </Tag>
                                <Tag color={opinionOptions.find(o => o.value === take.scriptSupervisorOpinion)?.color}>
                                  场: {opinionOptions.find(o => o.value === take.scriptSupervisorOpinion)?.label}
                                </Tag>
                                <Tag color={opinionOptions.find(o => o.value === take.soundOpinion)?.color}>
                                  录: {opinionOptions.find(o => o.value === take.soundOpinion)?.label}
                                </Tag>
                              </Space>
                              <Space size="small" wrap>
                                {take.cameraRoll && <Text type="secondary">📼 {take.cameraRoll}</Text>}
                                {take.soundRoll && <Text type="secondary">🎙️ {take.soundRoll}</Text>}
                                {take.lenses && <Text type="secondary">🔍 {take.lenses}</Text>}
                                {take.fps && <Text type="secondary">{take.fps}fps</Text>}
                              </Space>
                              {take.notes && <Text type="secondary" style={{ fontSize: 12 }}>{take.notes}</Text>}
                            </Space>
                          </Card>
                        </List.Item>
                      )}
                    />
                  ) : (
                    <Empty description="暂无Take记录" />
                  )}
                </Card>
              );
            }
          }}
          columns={[
            {
              title: '场次',
              dataIndex: 'sceneId',
              width: 120,
              render: (s) => typeof s === 'string' ? s : s?.sceneNumber || '-'
            },
            { title: '镜号', dataIndex: 'shotNumber', width: 80 },
            { title: '机位号', dataIndex: 'setupNumber', width: 80 },
            {
              title: '条数',
              width: 100,
              render: (_, r) => {
                const stats = takesStats(r.takes);
                return (
                  <Space>
                    <Tag color="blue">总 {stats.total}</Tag>
                    <Tag color="green">OK {stats.ok}</Tag>
                    <Tag color="red">NG {stats.ng}</Tag>
                  </Space>
                );
              }
            },
            { title: '最佳条', dataIndex: 'bestTake', width: 80, render: (v) => v ? `#${v}` : '-' },
            {
              title: '进度',
              width: 140,
              render: (_, r) => (
                <Select
                  size="small"
                  value={r.progress}
                  style={{ width: 110 }}
                  onChange={(v) => handleProgressChange(r._id, v)}
                  options={progressOptions.map(p => ({
                    label: <Space>{p.icon}{p.label}</Space>,
                    value: p.value
                  }))}
                />
              )
            },
            {
              title: '时长',
              width: 100,
              render: (_, r) => {
                if (r.actualStart && r.actualEnd) {
                  const diff = dayjs(r.actualEnd).diff(dayjs(r.actualStart), 'minute');
                  return `${diff} 分钟`;
                }
                return '-';
              }
            },
            {
              title: '操作',
              width: 220,
              fixed: 'right',
              render: (_, record) => (
                <Space size="small">
                  <Button
                    size="small"
                    icon={<CameraOutlined />}
                    onClick={() => {
                      setCurrentLog(record);
                      setTakeModalOpen(true);
                    }}
                  >
                    录Take
                  </Button>
                  <Button size="small" icon={<EditOutlined />}>编辑</Button>
                </Space>
              )
            }
          ]}
        />
      </Card>

      <Modal
        title="新建场记"
        open={createOpen}
        onOk={handleCreate}
        onCancel={() => setCreateOpen(false)}
        width={520}
      >
        <Form form={createForm} layout="vertical">
          <Form.Item name="projectId" label="项目" rules={[{ required: true }]} hidden>
            <Input />
          </Form.Item>
          <Form.Item name="callSheetId" label="所属通告单" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={callSheets.map(cs => ({
                label: `Day ${cs.dayNumber} - ${dayjs(cs.shootDate).format('YYYY-MM-DD')} ${cs.title}`,
                value: cs._id
              }))}
              onChange={(v) => {
                const cs = callSheets.find(c => c._id === v);
                if (cs) createForm.setFieldsValue({ projectId: cs.projectId });
              }}
            />
          </Form.Item>
          <Form.Item name="sceneId" label="对应场次" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={scenes.map(s => ({
                label: `${s.sceneNumber} - ${s.summary || s.title || ''}`,
                value: s._id
              }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="shotNumber" label="镜号">
                <Input placeholder="如：S1、A2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="setupNumber" label="机位号">
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="continuityNotes" label="连戏备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={currentLog ? `记录 Take - 场次 ${typeof currentLog.sceneId === 'string' ? currentLog.sceneId : currentLog.sceneId?.sceneNumber || ''}` : '记录 Take'}
        open={takeModalOpen}
        onOk={handleAddTake}
        onCancel={() => setTakeModalOpen(false)}
        width={560}
      >
        <Form form={takeForm} layout="vertical" initialValues={{
          directorOpinion: 'hold',
          scriptSupervisorOpinion: 'hold',
          soundOpinion: 'hold',
          issues: []
        }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="shotNumber" label="镜号">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="duration" label="时长(秒)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="startTime" label="开始时间">
                <Input placeholder={dayjs().format('HH:mm:ss')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="endTime" label="结束时间">
                <Input placeholder={dayjs().format('HH:mm:ss')} />
              </Form.Item>
            </Col>
          </Row>
          <Divider orientation="left" style={{ fontSize: 14 }}>技术参数</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="cameraRoll" label="胶片/卡号">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="soundRoll" label="声音卡号">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="lenses" label="镜头">
                <Input placeholder="如：35mm" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="aperture" label="光圈">
                <Input placeholder="如：f/2.8" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="fps" label="帧率">
                <InputNumber min={1} style={{ width: '100%' }} placeholder="24" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="filter" label="滤镜">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Divider orientation="left" style={{ fontSize: 14 }}>评价</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="directorOpinion" label="导演评价">
                <Select options={opinionOptions.map(o => ({ label: o.label, value: o.value }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="scriptSupervisorOpinion" label="场记评价">
                <Select options={opinionOptions.map(o => ({ label: o.label, value: o.value }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="soundOpinion" label="录音评价">
                <Select options={opinionOptions.map(o => ({ label: o.label, value: o.value }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="issues" label="问题(多选)">
            <Select
              mode="multiple"
              options={[
                { label: '表演问题', value: 'performance' },
                { label: '穿帮', value: 'continuity' },
                { label: '焦点虚', value: 'focus' },
                { label: '声音问题', value: 'sound' },
                { label: '灯光问题', value: 'lighting' },
                { label: '画面抖动', value: 'camera_shake' },
                { label: '其他', value: 'other' }
              ]}
            />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
