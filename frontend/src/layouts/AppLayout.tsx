import { Layout, Menu } from 'antd';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  FileTextOutlined,
  FieldTimeOutlined,
  VideoCameraOutlined,
  FolderOpenOutlined,
  DollarOutlined,
  BellOutlined
} from '@ant-design/icons';

const { Sider, Content, Header } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: <Link to="/">制片看板</Link> },
  { key: '/call-sheets', icon: <FileTextOutlined />, label: <Link to="/call-sheets">通告单管理</Link> },
  { key: '/scenes', icon: <FieldTimeOutlined />, label: <Link to="/scenes">场次分解</Link> },
  { key: '/shoot-logs', icon: <VideoCameraOutlined />, label: <Link to="/shoot-logs">场记录入</Link> },
  { key: '/footage', icon: <FolderOpenOutlined />, label: <Link to="/footage">素材审片</Link> },
  { key: '/expenses', icon: <DollarOutlined />, label: <Link to="/expenses">费用管理</Link> },
  { key: '/notifications', icon: <BellOutlined />, label: <Link to="/notifications">通知中心</Link> }
];

export default function AppLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const selectedKey = menuItems.find(m => location.pathname.startsWith(m.key))?.key || '/';

  return (
    <Layout className="app-layout">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
      >
        <div className="app-logo">
          {collapsed ? '制片' : '影视制片管理'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>
            {menuItems.find(m => m.key === selectedKey)?.label?.props?.children?.[1] || '制片看板'}
          </div>
          <div style={{ color: '#666' }}>
            {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </div>
        </Header>
        <Content>
          <div className="page-container">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
