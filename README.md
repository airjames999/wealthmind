# WealthMind — AI个人财富教练

> 不只是记账软件，而是你的AI Personal CFO

## 项目概述

WealthMind 是一个基于 AI 的个人财富管理系统，灵感来自《小狗钱钱》《财富自由之路》《巴比伦最富有的人》《纳瓦尔宝典》等经典财富书籍，结合行为经济学、认知行为疗法和动机访谈理论，打造真正帮助用户实现财富自由的 AI 财富教练。

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js 15 + React 18 + TypeScript |
| UI组件 | shadcn/ui + TailwindCSS + Framer Motion |
| 状态管理 | Zustand + TanStack Query |
| 图表 | Recharts |
| 后端框架 | NestJS + TypeScript |
| 数据库 | PostgreSQL (via Prisma ORM) |
| 缓存 | Redis |
| AI提供商 | Claude / OpenAI / Gemini / Custom |
| 任务调度 | NestJS Schedule (cron) |
| 文件上传 | Multer |
| 认证 | JWT (Access + Refresh Token) |

---

## 快速开始

### 前置要求
- Node.js >= 20
- pnpm >= 9
- PostgreSQL 16
- Redis 7

### 安装

```bash
# 克隆项目
git clone <repo>
cd wealthmind

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env
# 编辑 .env，填写数据库连接和AI API Key

# 使用Docker快速启动数据库
docker-compose up postgres redis -d

# 生成Prisma Client
pnpm db:generate

# 运行数据库迁移
pnpm db:migrate

# 启动开发服务器
pnpm dev
```

访问：
- 前端：http://localhost:3000
- 后端API：http://localhost:3001
- API文档：http://localhost:3001/api/docs

---

## 项目结构

```
wealthmind/
├── packages/
│   ├── database/          # Prisma Schema + 客户端
│   │   └── schema.prisma  # 完整数据模型
│   └── ai/                # AI提供商抽象层
│       ├── providers/     # Claude / OpenAI / Gemini
│       └── prompts/       # 系统提示词
├── apps/
│   ├── api/               # NestJS 后端
│   │   └── src/
│   │       └── modules/
│   │           ├── auth/          # 认证
│   │           ├── transactions/  # 交易记账
│   │           ├── ai/            # AI教练 + Agent调度
│   │           ├── budgets/       # 预算
│   │           ├── goals/         # 储蓄目标
│   │           ├── assets/        # 资产
│   │           ├── liabilities/   # 负债
│   │           ├── investments/   # 投资
│   │           ├── reports/       # 财务报告
│   │           ├── reminders/     # 提醒系统
│   │           └── stats/         # 统计分析
│   └── web/               # Next.js 前端
│       └── src/
│           ├── app/
│           │   ├── (auth)/        # 登录/注册
│           │   └── (dashboard)/   # 主应用
│           │       ├── dashboard/ # 财富概览
│           │       ├── coach/     # AI财富教练聊天
│           │       ├── transactions/ # 交易记录
│           │       ├── budgets/   # 预算管理
│           │       ├── goals/     # 储蓄目标
│           │       ├── assets/    # 资产负债
│           │       ├── investments/ # 投资管理
│           │       ├── reports/   # 财务报告
│           │       └── settings/  # 设置
│           ├── components/        # UI组件
│           ├── lib/               # 工具函数
│           └── store/             # 全局状态
└── docker-compose.yml
```

---

## AI Agent 工作流

### 交易录入流程
```
用户录入交易
    ↓
保存到数据库（立即响应用户）
    ↓
异步触发 AI 分析任务
    ↓
┌─────────────────────────────┐
│ AI Transaction Agent         │
│ 1. 智能分类                  │
│ 2. 情绪标签（必要/冲动/快乐） │
│ 3. 生成简短洞察              │
│ 4. 更新预算消耗              │
└─────────────────────────────┘
    ↓
更新 AI 记忆（用户消费模式）
    ↓
检查预算预警
    ↓
生成推送通知（如需要）
```

### 每日 AI 任务（早9点）
```
触发所有用户的每日任务
    ↓
生成今日财务洞察（Dashboard展示）
    ↓
检查预算使用情况 → 发送预警提醒
    ↓
检查账单到期 → 发送到期提醒
    ↓
更新用户财富等级
```

### AI 记忆系统
- 用户说到"我月薪15000" → 提取并存储 `monthly_salary: 15000`
- 用户说到"我有房贷" → 存储 `has_mortgage: true`
- 分析连续消费模式 → 存储 `habit_coffee: frequent_coffee_buyer`
- 每次对话时，AI 自动载入相关记忆，实现真正个性化

---

## MVP 开发路线图

### Phase 1（MVP核心 - 4-6周）

**目标：可以真正使用的基础记账 + AI**

- [x] 用户注册/登录（JWT）
- [x] 账户管理（现金/银行卡/支付宝/微信）
- [x] 快速记账（支出/收入）
- [x] 交易记录列表（搜索/筛选/分页）
- [x] 自动分类（AI）
- [x] Dashboard 总览（净资产/收支/图表）
- [x] AI财富教练聊天（流式输出）
- [x] AI长期记忆系统
- [x] 每日AI洞察
- [x] 财富等级系统（XP/连签）
- [x] 深色/浅色主题

**技术完成度：约70%已生成**

---

### Phase 2（完整财务管理 - 3-4周）

**目标：覆盖用户所有财务场景**

- [ ] 预算管理（月度/分类预算 + 实时预警）
- [ ] 储蓄目标（梦想基金 + 进度追踪）
- [ ] 资产管理（房产/车辆/股票/基金）
- [ ] 负债管理（房贷/车贷/信用卡还款提醒）
- [ ] 投资记录（持仓/收益追踪）
- [ ] 固定收支（工资自动录入/房租定期提醒）
- [ ] 预算超支提醒（推送通知）
- [ ] 账单到期提醒

---

### Phase 3（AI 深度功能 - 3-4周）

**目标：让AI真正成为财富教练**

- [ ] OCR 识别小票（拍照记账）
- [ ] 语音记账
- [ ] 支付宝/微信账单导入（CSV解析）
- [ ] 银行流水导入
- [ ] 每周AI复盘报告（自动生成）
- [ ] 每月AI财务报告（PDF导出）
- [ ] 消费模式深度分析（冲动消费识别）
- [ ] 储蓄率趋势 + 财务健康评分
- [ ] Agent 主动推送（不只是被动回答）
- [ ] AI风险预警（财务风险提前提示）

---

### Phase 4（增长与产品化 - 持续迭代）

**目标：打磨产品，提升留存**

- [ ] 家庭账本（多人协作）
- [ ] 年度财富报告（精美版，可分享）
- [ ] 财富自由进度计算器（FIRE计算器）
- [ ] 投资组合建议（基于风险偏好）
- [ ] 保险检查提醒
- [ ] 多货币支持
- [ ] 移动端优化（PWA）
- [ ] 数据备份/导出（JSON/Excel）
- [ ] 财富增长排行榜（可选匿名）
- [ ] 财经新闻关联（影响你的投资）

---

## API 接口文档

完整接口文档访问：`http://localhost:3001/api/docs`（Swagger UI）

### 核心接口速查

| 接口 | 方法 | 说明 |
|------|------|------|
| `/auth/register` | POST | 注册 |
| `/auth/login` | POST | 登录 |
| `/auth/me` | GET | 当前用户 |
| `/transactions` | GET | 交易列表 |
| `/transactions` | POST | 新增交易 |
| `/ai/chat` | POST | AI对话 |
| `/ai/chat/stream` | POST | 流式AI对话（SSE） |
| `/ai/insight` | GET | 今日洞察 |
| `/stats/dashboard` | GET | 仪表盘数据 |
| `/stats/cashflow` | GET | 现金流趋势 |
| `/stats/categories` | GET | 分类分析 |
| `/budgets` | GET/POST | 预算管理 |
| `/goals` | GET/POST | 目标管理 |
| `/goals/:id/contribute` | POST | 向目标存钱 |
| `/assets` | GET/POST | 资产管理 |
| `/liabilities` | GET/POST | 负债管理 |
| `/investments` | GET/POST | 投资管理 |
| `/reports/monthly` | GET | 月度报告 |
| `/reminders` | GET | 提醒列表 |

---

## 数据库设计原则

1. **软删除**：重要数据（交易、目标）使用 `isArchived` 标记，不物理删除
2. **审计追踪**：所有关键表包含 `createdAt`/`updatedAt`
3. **AI字段**：交易表包含 `aiAnalysis`、`emotionTag`、`isImpulsive` 等 AI 分析结果
4. **多账本**：支持用户创建多个账本（个人/家庭/公司）
5. **货币**：所有金额字段使用 `Decimal(20, 2)` 精度
6. **记忆索引**：`AIMemory` 通过 `type` 和 `importance` 建立索引，快速检索关键记忆

---

## AI 财富教练设计哲学

### 核心原则（来自行为经济学）
1. **不评判，只描述**：避免触发防御心理
2. **具体化**：把抽象数字转化为有意义的比较
3. **正向强化**：优先认可进步，再提问题
4. **小步骤**：每次只给1-2个可执行建议
5. **长期视角**：习惯 > 单次行为

### 说话风格示例

用户录入：外卖 38元

AI分析（后台自动）：
- 情绪标签：OPTIONAL（可选消费）
- 洞察：本月第7次外卖，累计¥266

AI教练说（用户问"我的消费怎么样"）：
> 本月外卖消费是¥266，相当于你一天工资的44%（如月薪6000）。
> 这不是说外卖不好，只是一个数据让你看见。
> 如果把其中一半用来定投，12个月就是¥1,596的本金。
> 你觉得现在的外卖频率符合你的生活质量期待吗？

---

## 部署

### Docker 一键部署

```bash
docker-compose up -d
```

### 生产环境变量

```env
DATABASE_URL=postgresql://user:pass@host:5432/wealthmind
REDIS_URL=redis://host:6379
JWT_SECRET=<强随机字符串>
ANTHROPIC_API_KEY=<Claude API Key>
NODE_ENV=production
```

---

## 贡献指南

1. 克隆项目：`git clone <repo>`
2. 新建分支：`git checkout -b feature/xxx`
3. 遵循代码规范：`pnpm lint`
4. 提交 PR，描述改动

---

*WealthMind — 让每一笔钱，都成为走向财务自由的一步。*
