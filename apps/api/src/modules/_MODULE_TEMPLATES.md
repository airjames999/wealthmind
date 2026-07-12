// ==================== 模块骨架模板 ====================
// 以下每个模块遵循与 Goals 模块相同的模式。

// ==================== BUDGETS MODULE ====================
// src/modules/budgets/budgets.controller.ts
// GET    /budgets         - 获取所有预算
// POST   /budgets         - 创建预算
// PUT    /budgets/:id     - 更新预算
// DELETE /budgets/:id     - 删除预算
// GET    /budgets/status  - 获取预算执行状态

// ==================== ACCOUNTS MODULE ====================
// src/modules/accounts/accounts.controller.ts
// GET    /accounts        - 获取账户列表（含余额）
// POST   /accounts        - 创建账户
// PUT    /accounts/:id    - 更新账户
// DELETE /accounts/:id    - 删除账户
// POST   /accounts/:id/adjust - 手动调整余额

// ==================== CATEGORIES MODULE ====================
// src/modules/categories/categories.controller.ts
// GET    /categories      - 获取分类（含系统默认+用户自定义）
// POST   /categories      - 创建自定义分类
// PUT    /categories/:id  - 更新分类
// DELETE /categories/:id  - 删除用户分类

// ==================== ASSETS MODULE ====================
// src/modules/assets/assets.controller.ts
// GET    /assets          - 获取资产列表
// POST   /assets          - 新增资产
// PUT    /assets/:id      - 更新资产
// PUT    /assets/:id/value - 更新估值（记录历史）
// DELETE /assets/:id      - 删除资产

// ==================== LIABILITIES MODULE ====================
// src/modules/liabilities/liabilities.controller.ts
// GET    /liabilities     - 获取负债列表
// POST   /liabilities     - 新增负债
// PUT    /liabilities/:id - 更新负债
// POST   /liabilities/:id/payment - 记录还款
// DELETE /liabilities/:id - 删除

// ==================== INVESTMENTS MODULE ====================
// src/modules/investments/investments.controller.ts
// GET    /investments     - 获取投资列表
// POST   /investments     - 新增投资
// PUT    /investments/:id - 更新投资
// POST   /investments/:id/record - 记录交易（买/卖/分红）
// DELETE /investments/:id - 删除

// ==================== REPORTS MODULE ====================
// src/modules/reports/reports.controller.ts
// GET    /reports/weekly?date=    - 周报
// GET    /reports/monthly?month=  - 月报（AI生成）
// GET    /reports/yearly?year=    - 年报
// POST   /reports/generate        - 主动触发生成

// ==================== REMINDERS MODULE ====================
// src/modules/reminders/reminders.controller.ts
// GET    /reminders       - 获取提醒列表
// PUT    /reminders/:id/read - 标记已读
// DELETE /reminders/:id   - 删除提醒

// ==================== UPLOADS MODULE ====================
// src/modules/uploads/uploads.controller.ts
// POST   /uploads/image   - 上传图片（返回URL）
// POST   /uploads/import/alipay  - 导入支付宝账单CSV
// POST   /uploads/import/wechat  - 导入微信账单CSV
// POST   /uploads/import/bank    - 导入银行流水

// ==================== USERS MODULE ====================
// src/modules/users/users.controller.ts
// GET    /users/me        - 获取当前用户信息
// PUT    /users/me        - 更新用户信息
// PUT    /users/me/settings - 更新设置
// PUT    /users/me/avatar  - 更新头像
// PUT    /users/me/password - 修改密码
