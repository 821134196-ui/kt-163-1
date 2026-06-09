# 影视剧组拍摄任务与通告单管理系统 - 架构说明

## 一、项目概述

本系统为独立制片 / 短剧团队提供一站式拍摄管理解决方案，覆盖从项目筹备、通告发布、场次分解、现场场记、素材审片到费用结算的全流程。

## 二、技术栈

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| 前端 | React 18 + TypeScript + Vite | 现代化前端开发体验 |
| UI组件库 | Ant Design 5 | 企业级组件库 |
| 路由 | React Router v6 | 单页应用路由 |
| 状态管理 | React Hooks (useState/useEffect) | 轻量状态管理 |
| HTTP 请求 | Axios | 前后端通信 |
| 后端 | Node.js + Express 4 | RESTful API 服务 |
| 数据库 | MongoDB + Mongoose ODM | 文档型数据库，适合灵活的影视数据结构 |
| 开发工具 | Nodemon + Vite HMR | 热更新开发体验 |

## 三、目录结构

```
kt-163-1/
├── backend/                          # 后端服务
│   ├── package.json
│   └── src/
│       ├── server.js                 # 服务启动入口
│       ├── app.js                    # Express 应用配置
│       ├── config/
│       │   └── database.js           # MongoDB 连接配置
│       ├── models/                   # Mongoose 数据模型 (7个模块)
│       │   ├── Project.js            # 项目模型
│       │   ├── CallSheet.js          # 通告单模型
│       │   ├── Scene.js              # 场次分解模型
│       │   ├── ShootLog.js           # 场记/拍摄进度模型
│       │   ├── Footage.js            # 素材管理模型
│       │   ├── Expense.js            # 费用管理模型
│       │   └── Notification.js       # 通知中心模型
│       ├── controllers/              # 业务控制器
│       │   ├── projectController.js
│       │   ├── callSheetController.js
│       │   ├── sceneController.js
│       │   ├── shootLogController.js
│       │   ├── footageController.js
│       │   ├── expenseController.js
│       │   └── notificationController.js
│       └── routes/                   # API 路由
│           ├── projectRoutes.js      # /api/projects
│           ├── callSheetRoutes.js    # /api/call-sheets
│           ├── sceneRoutes.js        # /api/scenes
│           ├── shootLogRoutes.js     # /api/shoot-logs
│           ├── footageRoutes.js      # /api/footage
│           ├── expenseRoutes.js      # /api/expenses
│           └── notificationRoutes.js # /api/notifications
│
├── frontend/                         # 前端应用
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   └── src/
│       ├── main.tsx                  # 应用入口
│       ├── App.tsx                   # 路由配置
│       ├── index.css                 # 全局样式
│       ├── types/
│       │   └── index.ts              # TypeScript 类型定义
│       ├── services/
│       │   └── api.ts                # API 服务封装 (Axios)
│       ├── layouts/
│       │   └── AppLayout.tsx         # 主布局 (侧边栏 + Header)
│       └── pages/                    # 页面组件
│           ├── Dashboard.tsx         # 制片看板
│           ├── CallSheetList.tsx     # 通告单列表
│           ├── CallSheetDetail.tsx   # 通告单详情
│           ├── SceneList.tsx         # 场次分解
│           ├── ShootLogPage.tsx      # 场记录入
│           ├── FootageReview.tsx     # 素材审片
│           ├── ExpensePage.tsx       # 费用管理
│           └── NotificationPage.tsx  # 通知中心
│
├── API_CONTRACT.md                   # API 契约文档
└── package.json                      # 根 Workspace 配置
```

## 四、核心数据模型关系

```
Project (项目)
  ├── 1:N → CallSheet (通告单)
  │     ├── 1:N → ShootLog (场记)
  │     │     └── 1:N → Take (条数/Take)
  │     └── N:N → Scene (场次，通过 scenes[] 嵌入)
  ├── 1:N → Scene (场次)
  │     ├── 1:N → Shot (分镜)
  │     ├── 1:N → Requirement (服化道需求)
  │     └── 1:N → Character (出场角色)
  ├── 1:N → ShootLog (场记)
  ├── 1:N → Footage (素材)
  │     └── 1:N → ReviewNote (审片意见)
  ├── 1:N → Expense (费用记录)
  └── 1:N → Notification (通知)
```

## 五、通告单与场次需求的关联模型

### 通告单 (CallSheet) ↔ 场次 (Scene)

**关联方式**: 通告单通过 `scenes[]` 数组嵌入关联场次，形成**多对多**关联：

```javascript
// CallSheet.scenes[] 结构
{
  sceneId: ObjectId → Scene._id,     // 关联场次主键
  sceneNumber: String,                // 冗余存储场次号，避免频繁 populate
  description: String,                // 冗余存储场次概要
  estimatedDuration: Number,          // 预计拍摄时长(分钟)
  shootOrder: Number,                 // 当日拍摄顺序
  status: scheduled | in_progress | completed | skipped | delayed
}
```

**设计考虑**:
1. **嵌入 + 引用混合模式**: `sceneId` 保持关联完整性，冗余字段用于列表展示性能
2. **独立状态追踪**: 场次在通告单内的拍摄状态独立于场次全局状态
3. **拍摄顺序**: `shootOrder` 定义当日的场次拍摄流程

### 场次 (Scene) 的服务化需求分解

每个场次内嵌 `requirements[]` 数组，按类别分解制作需求：

| category 类别 | 说明 |
|---|---|
| `prop` | 道具需求 |
| `wardrobe` | 服装需求 |
| `makeup` | 化妆造型需求 |
| `special_effect` | 特效需求 |
| `stunt` | 特技动作需求 |
| `vehicle` | 车辆需求 |
| `animal` | 动物演员需求 |
| `other` | 其他 |

每个需求项状态追踪: `pending` (待准备) → `prepared` (已准备) → `ready` (就位) / `missing` (缺失)

## 六、拍摄进度状态追踪机制

### 6.1 场次级状态 (Scene.status)

```
not_started (未开始)
    ↓
scheduled (已排期)  ← 被分配到某通告单
    ↓
in_progress (进行中)
    ↓
partially_shot (部分拍摄) ← 部分镜头完成
    ↓
completed (已完成)

on_hold (暂停) ← 随时可挂起
cancelled (取消) ← 终止
```

### 6.2 通告单内场次状态 (CallSheet.scenes[].status)

```
scheduled → in_progress → completed
                  ↓           ↓
               delayed     skipped
```

### 6.3 场记/镜头级状态 (ShootLog.progress)

```
not_started (未开始)
    ↓
setting_up (布光/架设中)
    ↓
shooting (拍摄中) ← 正在拍 Take
    ↓
reviewing (回看/确认) ← 导演回看素材
    ↓
completed (本镜头完成)

delayed (延期) ← 记录 delayReason + delayDuration(分钟)
paused (暂停)
```

### 6.4 Take 级评价 (Take.opinions)

每条 Take 从三个维度独立评价，最终选出 Circle Take (最佳条):

| 角色 | 字段 | 值 |
|---|---|---|
| 导演 | `directorOpinion` | ok / ng / hold / print |
| 场记 | `scriptSupervisorOpinion` | ok / ng / hold / print |
| 录音师 | `soundOpinion` | ok / ng / hold / print |

- `ShootLog.bestTake` 标记最终选用条号
- `Take.selected = true` 作为视觉高亮

### 6.5 素材审核状态 (Footage.status)

```
uploading → processing → ready → reviewing → approved
                                    ↓
                                  rejected
                                  ↓
                                archived
```

### 6.6 费用审批流程 (Expense.status)

```
draft (草稿)
    ↓ 提交
pending_approval (待审批)
    ↓ 审批通过
approved (已审批)
    ↓ 财务打款
paid (已支付)

rejected (已驳回) ← 审批不通过，附原因
```

## 七、前端页面模块说明

| 页面 | 路由 | 核心功能 |
|---|---|---|
| 制片看板 | `/` | 项目总览、拍摄进度、预算使用、近期通告、通知时间线 |
| 通告单列表 | `/call-sheets` | 通告单 CRUD、按日期/状态筛选、一键发布 |
| 通告单详情 | `/call-sheets/:id` | Call Sheet 标准视图：集合时间、场次顺序、服化道清单、天气占位 |
| 场次分解 | `/scenes` | 场次 CRUD、分镜管理、服化道需求追踪、角色列表、剧本内容 |
| 场记录入 | `/shoot-logs` | 现场快速录条、Take 评价、技术参数记录、最佳条评选、进度状态切换 |
| 素材审片 | `/footage` | 素材库浏览、粗剪版本管理、多人审片意见 (含时间戳+评分) |
| 费用管理 | `/expenses` | 费用录入、分类统计、审批流、预算对比 |
| 通知中心 | `/notifications` | 通告推送、变更提醒、明日预告、已读未读追踪 |

## 八、启动方式

```bash
# 1. 安装全部依赖
npm run install:all

# 2. 启动 MongoDB (需要本地 MongoDB 服务或配置连接串)
#    或设置环境变量: set MONGODB_URI=mongodb://...

# 3. 同时启动前后端 (开发模式)
npm run dev

# 4. 单独启动
npm run dev:backend   # 后端 http://localhost:3001
npm run dev:frontend  # 前端 http://localhost:5173
```

## 九、后续可扩展方向

1. **WebSocket 实时推送**: 通告变更、场记同步、费用审批实时通知
2. **用户权限**: RBAC 权限模型 (制片/导演/摄影/演员/财务)
3. **文件存储**: 对接 OSS/S3 实现素材文件上传与 CDN 分发
4. **移动端**: PWA 或小程序适配现场拍摄场景
5. **报表导出**: Excel/PDF 导出日生产报告、预算执行报告
6. **智能排期**: 基于场地/演员档期的 AI 辅助排期
