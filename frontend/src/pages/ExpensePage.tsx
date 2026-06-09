import { useEffect, useState } from 'react';
import {
  Card, Row, Col, Select, Table, Tag, Button, Space, Modal, Form, Input,
  InputNumber, App, DatePicker, Statistic, Progress, Empty,
  Typography, Divider, Drawer
} from 'antd';
import {
  PlusOutlined, CheckCircleOutlined, CloseCircleOutlined,
  DollarOutlined, EditOutlined, DeleteOutlined, FileTextOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { expenseApi, projectApi, callSheetApi } from '../services/api';
import type { Expense, Project, CallSheet } from '../types';

const { Text } = Typography;

const statusText: Record<string, string> = {
  draft: '草稿',
  pending_approval: '待审批',
  approved: '已审批',
  paid: '已支付',
  rejected: '已驳回'
};

const statusColor: Record<string, string> = {
  draft: 'default',
  pending_approval: 'processing',
  approved: 'blue',
  paid: 'success',
  rejected: 'error'
};

const categoryText: Record<string, string> = {
  crew_labor: '剧务劳务',
  cast_labor: '演员劳务',
  location: '场地费用',
  equipment: '器材租赁',
  wardrobe: '服装',
  makeup: '化妆',
  props: '道具',
  catering: '餐饮',
  transportation: '交通',
  accommodation: '住宿',
  post_production: '后期制作',
  other: '其他'
};

const categoryColor: Record<string, string> = {
  crew_labor: 'blue',
  cast_labor: 'purple',
  location: 'green',
  equipment: 'orange',
  wardrobe: 'magenta',
  makeup: 'pink',
  props: 'cyan',
  catering: 'gold',
  transportation: 'geekblue',
  accommodation: 'lime',
  post_production: 'volcano',
  other: 'default'
};

export default function ExpensePage() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [callSheets, setCallSheets] = useState<CallSheet[]>([]);
  const [summary, setSummary] = useState<any>({ total: 0, byCategory: {}, byStatus: {} });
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
      const [data, sum] = await Promise.all([
        expenseApi.list(filters),
        expenseApi.summary(filters)
      ]);
      setList(data);
      setSummary(sum);
    } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      await expenseApi.create({
        ...values,
        date: values.date?.toISOString(),
        status: 'pending_approval',
        currency: values.currency || 'CNY'
      });
      message.success('费用记录已提交');
      setCreateOpen(false);
      createForm.resetFields();
      loadData();
    } catch (e: any) {
      message.error(e.message || '失败');
    }
  };

  const handleApprove = (id: string) => {
    modal.confirm({
      title: '确认审批通过？',
      onOk: async () => {
        await expenseApi.approve(id, 'admin');
        message.success('已审批通过');
        loadData();
      }
    });
  };

  const handleReject = (id: string) => {
    modal.confirm({
      title: '确认驳回？',
      content: '请填写驳回原因',
      onOk: async () => {
        await expenseApi.reject(id, '不符合要求', 'admin');
        message.success('已驳回');
        loadData();
      }
    });
  };

  const handlePay = (id: string) => {
    modal.confirm({
      title: '确认标记为已支付？',
      onOk: async () => {
        await expenseApi.pay(id, 'bank_transfer');
        message.success('已标记为支付');
        loadData();
      }
    });
  };

  const categoryStats = Object.entries(summary.byCategory || {}).map(([k, v]) => ({
    category: k,
    amount: v as number,
    percent: summary.total > 0 ? Math.round(((v as number) / summary.total) * 100) : 0
  })).sort((a, b) => b.amount - a.amount);

  const approvedPaid = (summary.byStatus?.approved || 0) + (summary.byStatus?.paid || 0);

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card>
            <Statistic
              title="总支出(¥)"
              value={summary.total}
              precision={0}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic
              title="已审批+已支付(¥)"
              value={approvedPaid}
              precision={0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic
              title="待审批"
              value={summary.byStatus?.pending_approval || 0}
              precision={0}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#faad14' }}
              suffix={<Text type="secondary" style={{ fontSize: 14 }}>条</Text>}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic
              title="记录总数"
              value={summary.count || 0}
              suffix={<Text type="secondary" style={{ fontSize: 14 }}>条</Text>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title="分类占比">
            {categoryStats.length > 0 ? (
              <Space direction="vertical" style={{ width: '100%' }}>
                {categoryStats.slice(0, 8).map((c) => (
                  <div key={c.category}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Tag color={categoryColor[c.category]}>{categoryText[c.category] || c.category}</Tag>
                      <Space>
                        <Text strong>¥{c.amount.toLocaleString()}</Text>
                        <Text type="secondary">{c.percent}%</Text>
                      </Space>
                    </div>
                    <Progress percent={c.percent} showInfo={false} size="small" />
                  </div>
                ))}
              </Space>
            ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card
            title="费用明细"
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
                  style={{ width: 140 }}
                  placeholder="分类筛选"
                  allowClear
                  onChange={(v) => setFilters({ ...filters, category: v })}
                  options={Object.entries(categoryText).map(([k, v]) => ({ label: v, value: k }))}
                />
                <DatePicker.RangePicker
                  onChange={(dates) => setFilters({
                    ...filters,
                    dateFrom: dates?.[0]?.format('YYYY-MM-DD'),
                    dateTo: dates?.[1]?.format('YYYY-MM-DD')
                  })}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
                  新增费用
                </Button>
              </Space>
            }
          >
            <Table
              size="small"
              loading={loading}
              dataSource={list}
              rowKey="_id"
              columns={[
                {
                  title: '日期',
                  dataIndex: 'date',
                  width: 110,
                  render: (d) => dayjs(d).format('YYYY-MM-DD')
                },
                {
                  title: '分类',
                  dataIndex: 'category',
                  width: 100,
                  render: (c) => <Tag color={categoryColor[c]}>{categoryText[c] || c}</Tag>
                },
                { title: '标题', dataIndex: 'title' },
                {
                  title: '收款人',
                  dataIndex: ['recipient', 'name'],
                  width: 100,
                  render: (v) => v || '-'
                },
                {
                  title: '金额',
                  dataIndex: 'amount',
                  width: 120,
                  align: 'right',
                  render: (v) => <Text strong style={{ color: v > 0 ? '#cf1322' : undefined }}>¥{v.toLocaleString()}</Text>
                },
                {
                  title: '状态',
                  dataIndex: 'status',
                  width: 90,
                  render: (s) => <Tag color={statusColor[s]}>{statusText[s]}</Tag>
                },
                {
                  title: '操作',
                  width: 200,
                  fixed: 'right',
                  render: (_, record) => (
                    <Space size="small">
                      {record.status === 'pending_approval' && (
                        <>
                          <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => handleApprove(record._id)}>
                            审批
                          </Button>
                          <Button size="small" danger icon={<CloseCircleOutlined />} onClick={() => handleReject(record._id)}>
                            驳回
                          </Button>
                        </>
                      )}
                      {record.status === 'approved' && (
                        <Button size="small" type="primary" onClick={() => handlePay(record._id)}>
                          标记支付
                        </Button>
                      )}
                      <Button size="small" icon={<EditOutlined />}>编辑</Button>
                    </Space>
                  )
                }
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title="新增费用记录"
        open={createOpen}
        onOk={handleCreate}
        onCancel={() => setCreateOpen(false)}
        width={600}
      >
        <Form form={createForm} layout="vertical">
          <Form.Item name="projectId" label="所属项目" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={projects.map(p => ({ label: p.title, value: p._id }))}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="费用分类" rules={[{ required: true }]}>
                <Select options={Object.entries(categoryText).map(([k, v]) => ({ label: v, value: k }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="type" label="类型">
                <Select options={[
                  { label: '日结工资', value: 'daily_wage' },
                  { label: '租赁', value: 'rental' },
                  { label: '采购', value: 'purchase' },
                  { label: '报销', value: 'reimbursement' }
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="title" label="费用标题" rules={[{ required: true }]}>
            <Input placeholder="如：12月5日摄影指导日薪" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="date" label="发生日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="amount" label="金额(¥)" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="callSheetId" label="关联通告">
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
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name={['recipient', 'name']} label="收款人姓名">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name={['recipient', 'role']} label="角色/职务">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name={['recipient', 'contact']} label="联系方式">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="quantity" label="数量" initialValue={1}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="unitPrice" label="单价">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="unit" label="单位">
                <Input placeholder="如：天、小时、次" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="budgetCategory" label="预算分类">
            <Input placeholder="对应预算项" />
          </Form.Item>
          <Form.Item name="notes" label="备注说明">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="submittedBy" label="提交人">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
