// ==================== 前端页面结构说明 ====================

// 所有页面位于 apps/web/src/app/(dashboard)/

// ==================== /budgets ====================
// 预算管理页
// 组件：
// - BudgetCard: 单个预算卡片（进度条、剩余、预警状态）
// - CreateBudgetDialog: 创建/编辑预算
// - BudgetCalendar: 按时间维度查看预算
// 功能：
// - 创建月度/周度/年度预算
// - 按分类设置预算
// - 实时进度追踪
// - 超支预警

// ==================== /goals ====================
// 储蓄目标页
// 组件：
// - GoalCard: 目标卡片（进度圆环、截止时间、AI建议）
// - CreateGoalDialog: 创建目标
// - ContributeDialog: 向目标存钱
// - GoalTimeline: 目标时间线
// 功能：
// - 梦想基金管理
// - 自动计算每月需存金额
// - AI预测达成时间

// ==================== /assets ====================
// 资产负债页
// 组件：
// - AssetsList: 资产清单（房产/车/股票/基金/存款）
// - LiabilitiesList: 负债清单（房贷/车贷/信用卡）
// - NetWorthChart: 净资产趋势图
// - BalanceSheet: 资产负债表
// 功能：
// - 追踪所有资产价值变化
// - 管理所有债务
// - 计算净资产趋势

// ==================== /investments ====================
// 投资管理页
// 组件：
// - PortfolioOverview: 投资组合总览
// - InvestmentCard: 单个投资（收益率、持仓）
// - AllocationChart: 资产配置饼图
// - ReturnTrendChart: 收益趋势
// 功能：
// - 追踪股票/基金/加密货币
// - 计算总收益率
// - 资产配置分析

// ==================== /reports ====================
// 财务报告页
// Tab: 周报 | 月报 | 年报
// 组件：
// - ReportSummary: 报告摘要卡片
// - AIInsightSection: AI洞察文字报告
// - ExpenseBreakdown: 支出分解图表
// - IncomeVsExpenseChart: 收支对比
// - SavingsRateChart: 储蓄率趋势
// - TopMerchantsTable: 高频消费商户
// 功能：
// - 自动生成AI周/月/年报
// - 多维度数据可视化

// ==================== /settings ====================
// 设置页
// Tab: 账户信息 | AI设置 | 通知设置 | 账本设置 | 显示
// 组件：
// - ProfileSection: 个人信息
// - AIProviderSection: AI提供商配置（API Key、模型选择）
// - NotificationSection: 推送通知设置
// - LedgerSection: 账本管理
// - ThemeSection: 主题/货币/语言
// 关键：
// - 支持配置多个AI提供商（Claude/OpenAI/Gemini/Custom）
// - 支持自定义模型
// - 数据导出/删除账户
