import { useEffect, useState } from 'react';
import { Table, Card, Button, Space, Tag, DatePicker, Select, Modal, Form, Input, InputNumber, App, Row, Col } from 'antd';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined, SendOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { callSheetApi, projectApi, sceneApi } from '../services/api';
import type { CallSheet, Project, Scene } from '../types';
import { useNavigate } from 'react-router-dom';

const statusText: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消'
};

const statusColor: Record<string, string> = {
  draft: 'default',
  published: 'blue',
  in_progress: 'processing',
  completed: 'success',
  cancelled: 'red'
};

export default function CallSheetList() {
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const [list, setList] = useState<CallSheet[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, [filters]);

  useEffect(() => {
    projectApi.list({ status: 'active' }).then(setProjects);
    sceneApi.list().then(setScenes);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await callSheetApi.list(filters);
      setList(data);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        ...values,
        shootDate: values.shootDate.toISOString(),
        scenes: values.scenes?.map((s: any, idx: number) => ({
          sceneId: s,
          sceneNumber: scenes.find(sc => sc._id === s)?.sceneNumber || '',
          description: scenes.find(sc => sc._id === s)?.summary || '',
          shootOrder: idx + 1,
          status: 'scheduled'
        })) || [],
        callTimes: [],
        equipment: [],
        props: []
      };
      await callSheetApi.create(data);
      message.success('创建成功');
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (e: any) {
      message.error(e.message || '创建失败');
    }
  };

  const handlePublish = async (id: string) => {
    modal.confirm({
      title: '确认发布通告单？',
      content: '发布后将通知相关人员。',
      onOk: async () => {
        await callSheetApi.publish(id);
        message.success('已发布');
        loadData();
      }
    });
  };

  const handleDelete = async (id: string) => {
    modal.confirm({
      title: '确认删除？',
      onOk: async () => {
        await callSheetApi.delete(id);
        message.success('已删除');
        loadData();
      }
    });
  };

  return (
    <Card
      title="通告单列表"
      extra={
        <Space>
          <DatePicker.RangePicker
            onChange={(dates) => setFilters({
              ...filters,
              dateFrom: dates?.[0]?.format('YYYY-MM-DD'),
              dateTo: dates?.[1]?.format('YYYY-MM-DD')
            })}
          />
          <Select
            style={{ width: 140 }}
            placeholder="状态筛选"
            allowClear
            onChange={(v) => setFilters({ ...filters, status: v })}
            options={Object.entries(statusText).map(([k, v]) => ({ label: v, value: k }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            新建通告单
          </Button>
        </Space>
      }
    >
      <Table
        loading={loading}
        dataSource={list}
        rowKey="_id"
        columns={[
          { title: 'Day', dataIndex: 'dayNumber', width: 70 },
          {
            title: '拍摄日期',
            dataIndex: 'shootDate',
            width: 120,
            render: (d) => dayjs(d).format('YYYY-MM-DD')
          },
          { title: '标题', dataIndex: 'title' },
          { title: '场地', dataIndex: ['location', 'name'], width: 150 },
          {
            title: '集合时间',
            dataIndex: 'unitBaseCall',
            width: 100,
            render: (v) => v || '-'
          },
          {
            title: '场次',
            dataIndex: 'scenes',
            width: 100,
            render: (scenes) => scenes?.length || 0
          },
          {
            title: '天气',
            dataIndex: ['weather', 'condition'],
            width: 80,
            render: (v) => v || '-'
          },
          {
            title: '状态',
            dataIndex: 'status',
            width: 100,
            render: (s) => <Tag color={statusColor[s]}>{statusText[s]}</Tag>
          },
          {
            title: '操作',
            width: 240,
            fixed: 'right',
            render: (_, record) => (
              <Space size="small">
                <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/call-sheets/${record._id}`)}>
                  详情
                </Button>
                {record.status === 'draft' && (
                  <Button size="small" icon={<SendOutlined />} type="primary" onClick={() => handlePublish(record._id)}>
                    发布
                  </Button>
                )}
                <Button size="small" icon={<EditOutlined />}>编辑</Button>
                <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)}>删除</Button>
              </Space>
            )
          }
        ]}
      />

      <Modal
        title="新建通告单"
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
            <Col span={12}>
              <Form.Item name="dayNumber" label="拍摄Day" rules={[{ required: true }]}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="shootDate" label="拍摄日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="title" label="通告标题" rules={[{ required: true }]}>
            <Input placeholder="如：第3天-主场景日戏" />
          </Form.Item>
          <Form.Item name="shootingDay" label="拍摄日描述">
            <Input placeholder="如：Day 3 of 20" />
          </Form.Item>
          <Form.Item name="scenes" label="包含场次">
            <Select
              mode="multiple"
              showSearch
              optionFilterProp="label"
              options={scenes.map(s => ({
                label: `${s.sceneNumber} - ${s.summary || s.title}`,
                value: s._id
              }))}
            />
          </Form.Item>
          <Form.Item name="unitBaseCall" label="大队集合时间">
            <Input placeholder="如：06:30" />
          </Form.Item>
          <Form.Item name="mealBreak" label="用餐时间">
            <Input placeholder="如：12:00" />
          </Form.Item>
          <Form.Item name="specialNotes" label="特别说明">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
