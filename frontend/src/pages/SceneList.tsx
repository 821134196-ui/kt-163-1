import { useEffect, useState } from 'react';
import {
  Table, Card, Button, Space, Tag, Modal, Form, Input, InputNumber, Select,
  App, Row, Col, Drawer, Descriptions, List, Badge, Progress, Empty
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { sceneApi, projectApi } from '../services/api';
import type { Scene, Project } from '../types';

const statusText: Record<string, string> = {
  not_started: '未开始',
  scheduled: '已排期',
  in_progress: '进行中',
  partially_shot: '部分拍摄',
  completed: '已完成',
  on_hold: '暂停',
  cancelled: '取消'
};

const statusColor: Record<string, string> = {
  not_started: 'default',
  scheduled: 'blue',
  in_progress: 'processing',
  partially_shot: 'orange',
  completed: 'success',
  on_hold: 'warning',
  cancelled: 'error'
};

const requirementStatusColor: Record<string, string> = {
  pending: 'default',
  prepared: 'blue',
  ready: 'success',
  missing: 'error'
};

export default function SceneList() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Scene[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [form] = Form.useForm();

  useEffect(() => { loadData(); }, [filters]);
  useEffect(() => { projectApi.list({ status: 'active' }).then(setProjects); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      setList(await sceneApi.list(filters));
    } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      await sceneApi.create({ ...values, shots: [], requirements: [], characters: [] });
      message.success('创建成功');
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (e: any) {
      message.error(e.message || '创建失败');
    }
  };

  const handleDelete = (id: string) => {
    modal.confirm({
      title: '确认删除此场次？',
      onOk: async () => {
        await sceneApi.delete(id);
        message.success('已删除');
        loadData();
      }
    });
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    await sceneApi.updateStatus(id, status);
    message.success('状态已更新');
    loadData();
    if (currentScene && currentScene._id === id) {
      setCurrentScene({ ...currentScene, status: status as any });
    }
  };

  const viewDetail = (scene: Scene) => {
    setCurrentScene(scene);
    setDrawerOpen(true);
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title="场次分解列表"
        extra={
          <Space>
            <Select
              style={{ width: 180 }}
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
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
              新增场次
            </Button>
          </Space>
        }
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="_id"
          columns={[
            { title: '集数', dataIndex: 'episodeNumber', width: 70 },
            { title: '场次号', dataIndex: 'sceneNumber', width: 100, sorter: (a, b) => a.sceneNumber.localeCompare(b.sceneNumber) },
            { title: '标题/概要', dataIndex: ['summary', 'title'], render: (_, r) => r.summary || r.title || '-' },
            {
              title: '场景',
              width: 100,
              render: (_, r) => (
                <Space>
                  <Tag>{r.locationType === 'interior' ? '内' : r.locationType === 'exterior' ? '外' : '内/外'}</Tag>
                  <Tag color="purple">{({ day: '日', night: '夜', dawn: '晨', dusk: '昏', any: '任意' } as any)[r.timeOfDay]}</Tag>
                </Space>
              )
            },
            { title: '场地', dataIndex: ['location', 'name'], width: 120, ellipsis: true },
            { title: '页数', dataIndex: 'pageCount', width: 70 },
            {
              title: '分镜数',
              dataIndex: 'shots',
              width: 80,
              render: (s) => s?.length || 0
            },
            {
              title: '拍摄进度',
              width: 140,
              render: (_, r) => {
                const total = r.totalSetupTakes || 0;
                const done = r.completedTakes || 0;
                const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                return <Progress percent={percent} size="small" />;
              }
            },
            {
              title: '优先级',
              dataIndex: 'priority',
              width: 80,
              render: (p) => <Tag color={p === 'high' ? 'red' : p === 'medium' ? 'orange' : 'default'}>
                {p === 'high' ? '高' : p === 'medium' ? '中' : '低'}
              </Tag>
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 100,
              render: (s) => <Tag color={statusColor[s]}>{statusText[s]}</Tag>
            },
            {
              title: '操作',
              width: 180,
              fixed: 'right',
              render: (_, record) => (
                <Space size="small">
                  <Button size="small" icon={<EyeOutlined />} onClick={() => viewDetail(record)}>详情</Button>
                  <Select
                    size="small"
                    style={{ width: 90 }}
                    value={record.status}
                    onChange={(v) => handleUpdateStatus(record._id, v)}
                    options={Object.entries(statusText).map(([k, v]) => ({ label: v, value: k }))}
                  />
                  <Button size="small" icon={<EditOutlined />}>编辑</Button>
                  <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)}>删</Button>
                </Space>
              )
            }
          ]}
        />
      </Card>

      <Modal
        title="新增场次"
        open={modalOpen}
        onOk={handleCreate}
        onCancel={() => setModalOpen(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="projectId" label="所属项目" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={projects.map(p => ({ label: p.title, value: p._id }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="episodeNumber" label="集数" initialValue={1}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="sceneNumber" label="场次号" rules={[{ required: true }]}>
                <Input placeholder="如：1、2A、3B" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="pageCount" label="页数" initialValue={0}>
                <InputNumber min={0} step={0.1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="summary" label="场次概要">
            <Input placeholder="简要描述本场内容" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="locationType" label="场景类型" initialValue="interior">
                <Select options={[
                  { label: '内景 (INT)', value: 'interior' },
                  { label: '外景 (EXT)', value: 'exterior' },
                  { label: '内/外景', value: 'both' }
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="timeOfDay" label="时段" initialValue="day">
                <Select options={[
                  { label: '日', value: 'day' },
                  { label: '夜', value: 'night' },
                  { label: '晨', value: 'dawn' },
                  { label: '昏', value: 'dusk' },
                  { label: '任意', value: 'any' }
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="priority" label="优先级" initialValue="medium">
            <Select options={[
              { label: '高', value: 'high' },
              { label: '中', value: 'medium' },
              { label: '低', value: 'low' }
            ]} />
          </Form.Item>
          <Form.Item name="scriptContent" label="剧本内容">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title={currentScene ? `场次 ${currentScene.sceneNumber} 详情` : '场次详情'}
        width={720}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {currentScene ? (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="集数">{currentScene.episodeNumber}</Descriptions.Item>
              <Descriptions.Item label="场次号">{currentScene.sceneNumber}</Descriptions.Item>
              <Descriptions.Item label="场景">
                <Tag>{currentScene.locationType === 'interior' ? '内景' : currentScene.locationType === 'exterior' ? '外景' : '内/外景'}</Tag>
                <Tag color="purple">{({ day: '日', night: '夜', dawn: '晨', dusk: '昏', any: '任意' } as any)[currentScene.timeOfDay]}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="页数">{currentScene.pageCount}</Descriptions.Item>
              <Descriptions.Item label="场地" span={2}>
                {currentScene.location?.name || '待定'}
                {currentScene.location?.address && <div style={{ color: '#888', fontSize: 12 }}>{currentScene.location.address}</div>}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusColor[currentScene.status]}>{statusText[currentScene.status]}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="预计时长">{currentScene.estDuration || '-'} 分钟</Descriptions.Item>
              <Descriptions.Item label="概要" span={2}>{currentScene.summary || '-'}</Descriptions.Item>
            </Descriptions>

            <Card size="small" title="🎬 分镜列表" extra={<Tag>{currentScene.shots?.length || 0} 个镜头</Tag>}>
              {currentScene.shots && currentScene.shots.length > 0 ? (
                <List
                  size="small"
                  dataSource={currentScene.shots}
                  renderItem={(shot) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<Badge count={shot.shotNumber} style={{ backgroundColor: '#1677ff' }} />}
                        title={`${shot.size || '-'} / ${shot.angle || '-'} / ${shot.movement || '-'}`}
                        description={shot.description || shot.dialogue || '-'}
                      />
                    </List.Item>
                  )}
                />
              ) : (
                <Empty description="暂无分镜" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </Card>

            <Card size="small" title="🎭 出场角色">
              {currentScene.characters && currentScene.characters.length > 0 ? (
                <List
                  size="small"
                  dataSource={currentScene.characters}
                  renderItem={(c) => (
                    <List.Item>
                      <List.Item.Meta
                        title={c.name}
                        description={
                          <Space size="small">
                            <Text type="secondary">{c.role}</Text>
                            {c.actor && <Tag color="blue">饰演: {c.actor}</Tag>}
                            {c.wardrobe && <Tag color="purple">服装: {c.wardrobe}</Tag>}
                            {c.makeup && <Tag color="pink">妆: {c.makeup}</Tag>}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              ) : (
                <Empty description="暂无角色" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </Card>

            <Card size="small" title="📦 服化道需求清单">
              {currentScene.requirements && currentScene.requirements.length > 0 ? (
                <List
                  size="small"
                  dataSource={currentScene.requirements}
                  renderItem={(req, idx) => (
                    <List.Item
                      actions={[
                        <Select
                          key="status"
                          size="small"
                          value={req.status}
                          style={{ width: 100 }}
                          onChange={(v) => {
                            const newReqs = [...(currentScene.requirements || [])];
                            newReqs[idx].status = v;
                            setCurrentScene({ ...currentScene, requirements: newReqs });
                          }}
                          options={[
                            { label: '待准备', value: 'pending' },
                            { label: '已准备', value: 'prepared' },
                            { label: '就绪', value: 'ready' },
                            { label: '缺失', value: 'missing' }
                          ]}
                        />
                      ]}
                    >
                      <List.Item.Meta
                        avatar={
                          <Tag color={
                            req.category === 'prop' ? 'blue' :
                            req.category === 'wardrobe' ? 'purple' :
                            req.category === 'makeup' ? 'pink' : 'orange'
                          }>
                            {({ prop: '道具', wardrobe: '服装', makeup: '化妆', special_effect: '特效', stunt: '特技', vehicle: '车辆', animal: '动物', other: '其他' } as any)[req.category]}
                          </Tag>
                        }
                        title={`${req.item} × ${req.quantity}`}
                        description={
                          <Space>
                            {req.responsible && <Text type="secondary">负责: {req.responsible}</Text>}
                            {req.notes && <Text type="secondary">{req.notes}</Text>}
                          </Space>
                        }
                      />
                      <Tag color={requirementStatusColor[req.status]}>
                        {({ pending: '待准备', prepared: '已准备', ready: '就绪', missing: '缺失' } as any)[req.status]}
                      </Tag>
                    </List.Item>
                  )}
                />
              ) : (
                <Empty description="暂无需求清单" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </Card>

            {currentScene.scriptContent && (
              <Card size="small" title="📄 剧本内容">
                <pre style={{ whiteSpace: 'pre-wrap', background: '#fafafa', padding: 12, borderRadius: 4 }}>
                  {currentScene.scriptContent}
                </pre>
              </Card>
            )}
          </Space>
        ) : <Empty />}
      </Drawer>
    </Space>
  );
}
