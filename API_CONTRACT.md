# 影视剧组拍摄任务与通告单管理系统 - API 契约

## 基础信息
- Base URL: `/api`
- Content-Type: `application/json`
- 时间格式: ISO 8601 (`YYYY-MM-DDTHH:mm:ss.sssZ`)

---

## 1. 项目模块 (Projects)

### 1.1 获取项目列表
```
GET /api/projects?status=&stage=&type=
```
**Query 参数**:
- `status`: active | paused | archived
- `stage`: preparation | shooting | post_production | completed
- `type`: series | movie | short | commercial | mv | other

**响应**: `Project[]`

### 1.2 获取项目详情
```
GET /api/projects/:id
```
**响应**: `Project`

### 1.3 获取项目仪表盘数据
```
GET /api/projects/:id/dashboard
```
**响应**:
```json
{
  "totalScenes": 0,
  "completedScenes": 0,
  "progressPercent": 0,
  "totalCallSheets": 0,
  "totalSpent": 0,
  "upcomingCallSheets": []
}
```

### 1.4 创建项目
```
POST /api/projects
```
**请求体**: `Partial<Project>` (title, type 必填)

### 1.5 更新项目
```
PUT /api/projects/:id
```
**请求体**: `Partial<Project>`

### 1.6 删除项目
```
DELETE /api/projects/:id
```

---

## 2. 通告单模块 (Call Sheets)

### 2.1 获取通告单列表
```
GET /api/call-sheets?projectId=&status=&dateFrom=&dateTo=
```

### 2.2 获取通告单详情
```
GET /api/call-sheets/:id
```
**响应**: `CallSheet` (populate scenes.sceneId)

### 2.3 创建通告单
```
POST /api/call-sheets
```
**请求体**: `Partial<CallSheet>` (projectId, dayNumber, shootDate 必填)

### 2.4 更新通告单
```
PUT /api/call-sheets/:id
```

### 2.5 删除通告单
```
DELETE /api/call-sheets/:id
```

### 2.6 发布通告单
```
POST /api/call-sheets/:id/publish
```
**说明**: 将 status 设为 published，记录 publishedAt

---

## 3. 场次模块 (Scenes)

### 3.1 获取场次列表
```
GET /api/scenes?projectId=&status=&episodeNumber=
```

### 3.2 获取场次详情
```
GET /api/scenes/:id
```

### 3.3 创建场次
```
POST /api/scenes
```
**请求体**: `Partial<Scene>` (projectId, sceneNumber, locationType, timeOfDay 必填)

### 3.4 更新场次
```
PUT /api/scenes/:id
```

### 3.5 删除场次
```
DELETE /api/scenes/:id
```

### 3.6 更新场次状态
```
PATCH /api/scenes/:id/status
```
**请求体**: `{ "status": "not_started" | "scheduled" | "in_progress" | "partially_shot" | "completed" | "on_hold" | "cancelled" }`

### 3.7 更新需求项状态
```
PATCH /api/scenes/:id/requirement
```
**请求体**: `{ "requirementIndex": 0, "status": "pending" | "prepared" | "ready" | "missing" }`

---

## 4. 拍摄进度/场记模块 (Shoot Logs)

### 4.1 获取场记列表
```
GET /api/shoot-logs?projectId=&callSheetId=&sceneId=&progress=
```

### 4.2 获取场记详情
```
GET /api/shoot-logs/:id
```

### 4.3 创建场记
```
POST /api/shoot-logs
```
**请求体**: `Partial<ShootLog>` (callSheetId, sceneId, projectId 必填)

### 4.4 更新场记
```
PUT /api/shoot-logs/:id
```

### 4.5 删除场记
```
DELETE /api/shoot-logs/:id
```

### 4.6 新增 Take
```
POST /api/shoot-logs/:id/takes
```
**请求体**:
```json
{
  "shotNumber": "S1",
  "startTime": "2024-01-15T08:30:00.000Z",
  "endTime": "2024-01-15T08:32:15.000Z",
  "directorOpinion": "ok",
  "lenses": "35mm",
  "aperture": "f/2.8",
  "fps": 24,
  "notes": "",
  "issues": []
}
```

### 4.7 更新 Take
```
PATCH /api/shoot-logs/:id/takes
```
**请求体**: `{ "takeIndex": 0, ...TakeUpdate }`

### 4.8 设置最佳条
```
PATCH /api/shoot-logs/:id/best-take
```
**请求体**: `{ "takeNumber": 3 }`

### 4.9 更新拍摄进度状态
```
PATCH /api/shoot-logs/:id/progress
```
**请求体**:
```json
{
  "progress": "not_started" | "setting_up" | "shooting" | "reviewing" | "completed" | "delayed" | "paused",
  "delayReason": "演员迟到",
  "delayDuration": 45
}
```

---

## 5. 素材管理模块 (Footage)

### 5.1 获取素材列表
```
GET /api/footage?projectId=&sceneId=&shootLogId=&status=&isRoughCut=
```

### 5.2 获取素材详情
```
GET /api/footage/:id
```

### 5.3 创建素材记录
```
POST /api/footage
```
**请求体**: `Partial<Footage>` (projectId, sceneId, fileName, fileType 必填)

### 5.4 更新素材
```
PUT /api/footage/:id
```

### 5.5 删除素材
```
DELETE /api/footage/:id
```

### 5.6 添加审片意见
```
POST /api/footage/:id/reviews
```
**请求体**:
```json
{
  "reviewer": "导演姓名",
  "role": "director",
  "comment": "表演不错，声音有点小",
  "timestamp": "01:23",
  "rating": 4
}
```

### 5.7 更新素材状态
```
PATCH /api/footage/:id/status
```
**请求体**: `{ "status": "uploading" | "processing" | "ready" | "reviewing" | "approved" | "rejected" | "archived" }`

---

## 6. 费用模块 (Expenses)

### 6.1 获取费用列表
```
GET /api/expenses?projectId=&category=&status=&dateFrom=&dateTo=
```

### 6.2 获取费用汇总
```
GET /api/expenses/summary?projectId=
```
**响应**:
```json
{
  "total": 0,
  "byCategory": { "crew_labor": 0, "equipment": 0 },
  "byStatus": { "approved": 0, "paid": 0 },
  "count": 0
}
```

### 6.3 获取费用详情
```
GET /api/expenses/:id
```

### 6.4 创建费用记录
```
POST /api/expenses
```
**请求体**: `Partial<Expense>` (projectId, category, title, amount, date 必填)

### 6.5 更新费用记录
```
PUT /api/expenses/:id
```

### 6.6 删除费用记录
```
DELETE /api/expenses/:id
```

### 6.7 审批通过
```
POST /api/expenses/:id/approve
```
**请求体**: `{ "approvedBy": "admin" }`

### 6.8 驳回
```
POST /api/expenses/:id/reject
```
**请求体**: `{ "rejectionReason": "发票不完整", "approvedBy": "admin" }`

### 6.9 标记已支付
```
POST /api/expenses/:id/pay
```
**请求体**: `{ "paymentMethod": "bank_transfer" | "cash" | "wechat" | "alipay" | "card" | "other" }`

---

## 7. 通知模块 (Notifications)

### 7.1 获取通知列表
```
GET /api/notifications?projectId=&type=&priority=
```

### 7.2 获取通知详情
```
GET /api/notifications/:id
```

### 7.3 创建通知
```
POST /api/notifications
```
**请求体**: `Partial<Notification>` (type, title 必填)

### 7.4 更新通知
```
PUT /api/notifications/:id
```

### 7.5 删除通知
```
DELETE /api/notifications/:id
```

### 7.6 标记已读
```
PATCH /api/notifications/:id/read
```
**请求体**: `{ "recipientName": "张三" }`

### 7.7 发送通知
```
POST /api/notifications/:id/send
```

---

## 8. 健康检查
```
GET /api/health
```
**响应**: `{ "status": "ok", "timestamp": "..." }`
