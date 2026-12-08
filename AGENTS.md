# operator — runeshop 运营端

> 这是 operator 仓库的工作说明和局部规格，不是 runeshop 文档的复制品。
> 后端接口、字段、错误码的最终真相是 `../runeshop/AGENTS.md` 的 §5–§7；
> 这里记录 operator 自己的实现、页面规则和容易踩的坑。
> 最后更新：2026-12-08

## 0. 现在能做什么

已经跑通：

- 运营登录 / 登出 / 启动时探测会话
- 首次登录强制修改初始密码（`must_change_password` / `1008`）
- 账号设置：昵称、头像、修改密码
- 入驻审核：列表、筛选、分页、详情、通过、拒绝
- 待激活商户：列表、重发邀请
- 商户列表：列表、筛选、分页、详情、单账号冻结 / 解冻
- 店铺列表：列表、状态筛选、关键词搜索、详情、店铺冻结 / 解冻
- 类目管理：树形列表、筛选、新建、编辑、移动、启停、删除、详情
- 品牌管理：列表、筛选、分页、新建、编辑、Logo、启停、删除
- 规格管理：规格组 / 规格值增删改
- 类目参数：按类目维护参数、必填 / 排序、单选参数选项
- 商品监管：全平台商品列表（状态 / 归档 / 分页）、商品详情（店铺、图片、SKU、参数、强制下架信息）、强制下架 / 解除、监管历史
- 运营角色组：列表、详情、新建 / 编辑、权限勾选、删除
- 运营账号：分页列表、详情、新建、换角色组、停用 / 启用、重置密码
- 审计日志：身份 / 内容双页签、筛选、分页、明细
- 顶栏面包屑、明暗主题、右上角 Toast、统一模态框

还没做：

- 仪表盘 / 经营数据（需先定后端指标）

## 1. 它是什么，不是什么

**是什么**

- runeshop 的运营后台，负责审核、商户查询和商品字典维护。
- 它也是后端契约的可视化探针：认证、权限、分页、错误码都在真实页面上走一遍。
- 学习项目：前端尽量薄，先把服务间通信和业务边界学透。

**不是什么**

- 不是申请人提交页；公开申请接口属于申请人侧。
- 不是商家中心，也不是顾客商店。
- 不修改后端代码；契约以 runeshop 为准。
- 不做 SSR、移动端和通用后台框架。

## 2. 技术栈

| 项 | 选择 | 说明 |
|---|---|---|
| 构建 / 运行 / 测试 | NSH 0.7.2 | `nsh run`、`nsh check`、`nsh test --target web` |
| 语言 | TSX | NSH 自己的 `signal` / `resource`，不是 React |
| 目标 | web | 浏览器里跑，开发用 `--target web` |
| UI | NSH 内置组件 | `View` / `Text` / `Button` / `Input` / `DataTable` / `Dialog` |
| 图标 | `nsh-icon` + Tabler | 必须 pin `0.2.2`，0.2.3 会和 NSH 0.7.2 撞版本 |
| 样式 | `nsh.json` 主题 token | 明暗两套 token，不在页面里散写颜色 |
| 路由 | `NavStack` | 内存路由，不是浏览器 URL 路由 |
| 全局状态 | `signal` | 只放会话、主题、Toast；服务器数据用页面级 `resource` |

## 3. 怎么跑

```bash
cd ~/Projects/operator
nsh run --target web --port 8790
```

另一个终端：

```bash
caddy run --config ~/Projects/operator/dev/Caddyfile
```

浏览器打开：

```text
http://localhost:5173/
```

端口关系：

```text
浏览器 :5173  → Caddy
  ├─ /api/*   → gateway :8080
  └─ 其它     → nsh :8790
```

- 开发全程只用 `localhost`，不要混用 `127.0.0.1`；Cookie 按 host 存。
- 不要直接打开 `8790` 页面，否则 `/api` 代理和登录 Cookie 不对。
- 页面提示「无法连接后端」时，先看 `8080` 是否在听：
  ```bash
  ss -ltnp | grep -E '50051|8080|5173|8790'
  curl -i http://localhost:5173/api/operator/auth/me
  ```
  未登录时返回 `HTTP 200` + `code:1002` 是正常的。
- 后端由 runeshop 的 `dev/run.sh` 启动；identity 在 `50051`，gateway 在 `8080`。
- 检查 / 测试：`nsh check`、`nsh test --target web`。
- 测试账号：`root / pass1234`（super_admin，`permissions:["*"]`）；`reviewer1 / pass1234`（审核员）。

## 4. 代码怎么分层

```text
src/
├── api/         请求和领域类型；只负责解析、抛 ApiError
├── stores/      全局状态：auth / theme / toast
├── router/      路由定义和侧栏导航
├── layouts/     AppShell：侧栏 + 顶栏 + 路由
├── pages/       页面编排：状态、接口调用、业务事件
├── components/  页面级 UI、可复用组件、详情/表单弹层
└── utils/       纯函数：格式化、错误文案、类目树
```

规则：

- 页面文件默认不超过 300 行；超了先拆组件或纯逻辑。
- 页面只做「状态 + 接口 + 编排」，不要在里面定义可复用的表格、弹层、卡片。
- 服务器数据用页面级 `resource`；不要把列表数据塞进全局 store。
- 请求层只做「发请求、解析信封、抛 `ApiError`」；页面按 `code` 决定提示。
- 组件优先用 NSH 内置组件和主题 token；不引入 React UI 库。
- 命名直白，结构可预测，不为「以后可能用到」提前抽象。

常见目录：

```text
components/list/        FilterTabs / ListEmpty / ListError / TableSkeleton
components/forms/       FormField / FormRow / DetailField / DefinitionRow
components/catalog/     类目、品牌、规格、商品相关表格和弹层
components/attributes/  类目参数、参数选项、类目选择
components/applications/入驻审核详情和审核面板
components/merchants/   商户页头、列表、详情、店铺操作
components/shops/       店铺筛选、列表、详情、状态动作
components/roles/       角色组列表、详情、权限勾选
components/operators/   运营账号列表、详情、新建和账号动作
components/audit/       审计筛选、列表、明细
components/account/     账号摘要、基本资料、安全设置
```

## 5. 页面规则（用户体验）

### 列表

- 列表用来扫读和做决定，不是数据库浏览器。
- 不再在列表里显示 UUID；技术 ID 只放详情。
- 行高统一 48，骨架单行。
- 主列只放人认得的信息：店铺名、品牌名、类目名、账号。
- 状态、时间、数量、角色这些字段要能直接回答问题。
- 图片只在有真实数据时使用：品牌 Logo 已有；商户 / 店铺图片要等后端 DTO。
- 没有数据的区域要显示空状态；请求失败要显示错误和重试；加载中显示骨架。

### 模态框

- 详情：720px，居中。
- 表单：520px，居中。
- 删除 / 小确认：420px，居中。
- 统一使用 `ContentDialog`：
  - 背景 120ms 淡入；
  - 卡片 150ms 淡入；
  - 不做缩放、不做上下位移；
  - 需要退场动画时传 `closing`，调用方等过渡结束再卸载。
- 所有模态框右上角必须有 X；表单 / 确认框统一用 `DialogHeader`，详情用各自 header 的关闭按钮。
- 详情里的危险操作（冻结店铺、删除品牌等）优先放在详情内联确认，不要随便再叠一层弹窗。
- 模态是真正的模态：打开时侧栏和顶栏不会接收操作，先关闭再导航。

### Toast

- 统一用 `stores/toast.ts` 的 `toast.success / error / info`。
- 右上角 380px 卡片，带状态色条、图标、标题和说明。
- 成功 3.2 秒，信息 4.2 秒，错误 6 秒。
- 悬停展开并暂停计时；右滑或 Esc 可关闭。
- 不要再手写 `alert` 或临时浮层。

### 错误提示

- 业务失败通常是 HTTP 200，真正结果看信封里的 `code`。
- 用户看到的文案要说人话：
  - 不要写「RPC failed」「HTTP 502」；
  - 写「没有权限」「店铺名已被占用」「该申请已被处理」。
- 统一走 `utils/api-error.ts` 的 `apiErrorMessage`；需要特殊文案时传 `overrides`。
- `1002`：登录失效，重新探测会话；
- `1005`：没有权限，隐藏入口并提示；
- `1006`：状态已变更，刷新数据；
- `5000`：服务不可用或内部错误。
- 表单提交时禁用按钮，防止重复提交；错误尽量在表单内联显示。

### 权限

- 侧栏入口和危险按钮按权限隐藏，但服务端仍会再拦一次。
- `permissions` 可能是 `["*"]`，判断时先走通配。
- 后端实际权限是细粒度的（如 `category.view` / `category.edit` / `shop.freeze`）。
- 侧栏入口统一用查看权限：`merchant.view` / `category.view` / `brand.view` / `spec.view` / `attribute.view`。
- 新增入口权限：`product.view` / `operator.role.manage` / `operator.account.manage` / `audit.view`。
- `operator.role.manage` / `operator.account.manage` 是不可分配权限，实际只有 `super_admin`（`["*"]`）能看到“平台管理”。
- 具体动作按钮还要按各自的 create / edit / delete / freeze 等权限隐藏；这一步还没全部补齐。

## 6. 后端契约

> 完整字段和错误码以 runeshop `AGENTS.md` §5–§7 为准；这里只列 operator 用到的接口。

### 6.1 统一返回壳

```ts
type Meta = { total?: number; page?: number; page_size?: number };
type Api<T> = {
  code: number;
  message: string;
  data: T | null;
  meta: Meta;       // 恒存在，可能是 {}
  trace_id: string;
};
```

- 成功 `code: 0`；业务失败也是 HTTP 200。
- 失败时 `data` 通常是 `null`，列表为空是 `[]`。
- `meta` 没有分页时是 `{}`，不是 `null`。
- 时间 RFC3339 UTC；ID 是 UUID v7。
- 请求体缺字段或格式不对时，axum 可能直接返 400/415/422 纯文本；这是传输错误，按 `5000` 处理。

### 6.2 当前已接入

| 方法 | gateway 路径 | 说明 |
|---|---|---|
| POST | `/operator/auth/login` | 登录，成功写 Cookie |
| GET | `/operator/auth/me` | 当前运营账号 |
| POST | `/operator/auth/logout` | 登出，幂等 |
| PATCH | `/operator/auth/me` | 改昵称 |
| POST | `/operator/auth/avatar` | 上传头像（原始字节） |
| DELETE | `/operator/auth/avatar` | 删除头像 |
| POST | `/operator/auth/password` | 改密码，成功后踢所有 session |
| GET | `/operator/merchant-applications?status=&keyword=&page=&page_size=` | 入驻申请列表，分页；`keyword` 匹配店铺名 / 用户名 / 邮箱 |
| GET | `/operator/merchant-applications/{id}` | 申请详情 |
| POST | `/operator/merchant-applications/{id}/approve` | 通过 |
| POST | `/operator/merchant-applications/{id}/reject` | 拒绝，原因必填 |
| GET | `/operator/merchants/unactivated` | 待激活商户 |
| POST | `/operator/merchants/{id}/resend-invite` | 重发邀请 |
| GET | `/operator/merchants?status=&keyword=&role=&page=&page_size=` | 商户账号列表；`keyword` 匹配用户名 / 邮箱 / 昵称 / 店铺名，`role=owner\|staff` |
| GET | `/operator/merchants/{id}` | 商户详情（★ 新增：含店铺 logo / 简介） |
| POST | `/operator/merchants/{id}/freeze` | ★ 冻结单个商户账号 |
| POST | `/operator/merchants/{id}/unfreeze` | ★ 解冻单个商户账号 |
| GET | `/operator/shops?status=&keyword=&page=&page_size=` | ★ 店铺列表（`logo_url` / `description`）；`keyword` 匹配店名 / 简介 |
| GET | `/operator/shops/{id}` | 店铺详情（★ 同上） |
| POST | `/operator/shops/{id}/freeze` | 冻结店铺 |
| POST | `/operator/shops/{id}/unfreeze` | 解冻店铺 |
| GET / POST / PATCH / DELETE | `/operator/categories...` | 类目 CRUD、移动、启停 |
| GET / POST / PATCH / DELETE | `/operator/brands...` | 品牌 CRUD、启停、Logo |
| GET / POST / PATCH / DELETE | `/operator/spec-groups...` | 规格组 / 规格值（已接入） |
| GET / POST / PATCH / DELETE | `/operator/attributes...` | 类目参数 / 选项（前端未接） |
| GET | `/operator/permissions` | ★ 运营端权限目录，角色组界面用 |
| GET / POST | `/operator/roles` | ★ 角色组列表 / 建组 |
| PATCH / DELETE | `/operator/roles/{id}` | ★ 改名 / 改权限 / 删组 |
| GET / POST | `/operator/operators` | ★ 运营账号列表 / 直接建号 |
| PATCH | `/operator/operators/{id}` | ★ 换角色组 |
| POST | `/operator/operators/{id}/disable` | ★ 停用运营账号 |
| POST | `/operator/operators/{id}/enable` | ★ 启用运营账号 |
| POST | `/operator/operators/{id}/reset-password` | ★ 重置为临时密码 |
| GET | `/operator/audit-logs` | ★ 身份 / 权限 / 店铺审计；过滤 `action` / `actor_id` / `shop_id` / `target_type` / `target_id` / `from` / `to` + 分页 |
| GET | `/operator/catalog-audit-logs` | ★ 内容审计（类目 / 品牌 / 规格组 / 规格值 / 参数 / 参数选项）；过滤 `action` / `actor_id` / `target_type` / `target_id` / `from` / `to` + 分页 |
| GET | `/operator/products?status=&shop_id=&archived=&keyword=&page=&page_size=` | ★ 全平台商品列表；`keyword` 匹配商品名 / 副标题 / SKU 编码 |
| GET | `/operator/products/{id}` | ★ 运营商品详情 |
| POST | `/operator/products/{id}/force-off-shelf` | ★ 强制下架，body `{reason}` |
| POST | `/operator/products/{id}/allow-publish` | ★ 解除强制下架 |
| GET | `/operator/products/{id}/moderation-logs` | ★ 商品监管历史 |

前端路径统一加 `/api` 前缀；Caddy 的 `handle_path` 会剥掉。
例如 `/api/operator/auth/me` → gateway `/operator/auth/me`。

### 6.3 关键类型

```ts
type OperatorMe = {
  id: string;
  username: string;
  email: string;
  role: "operator";
  permissions: string[];
  nickname?: string | null;
  avatar_url?: string | null;
  must_change_password: boolean;
};

type MerchantApplication = {
  id: string;
  shop_name: string;
  username: string;
  email: string;
  status: "pending" | "approved" | "rejected" | "unspecified";
  review_note: string;
  created_at: string;
  reviewed_at: string;
};

type MerchantAccount = {
  id: string;
  username: string;
  email: string;
  shop_id: string;
  shop_name: string;
  role: "owner" | "staff";
  status: "active" | "frozen";
  created_at: string;
};

type ShopDetail = {
  id: string;
  name: string;
  status: "active" | "frozen";
  created_at: string;
  owner_username: string;
  owner_email: string;
  merchant_count: number;
};

// 2026-12-06 新增
type MerchantDetail = {
  id: string;
  username: string;
  email: string;
  nickname: string;
  avatar_url: string;
  role_id: string;
  role_code: string;
  role_name: string;
  status: "active" | "frozen";
  shop_id: string;
  shop_name: string;
  shop_logo_url: string;
  shop_description: string;
  must_change_password: boolean;
  created_at: string;
  updated_at: string;
};

type OperatorRole = {
  id: string;
  code: string;
  name: string;
  is_protected: boolean;
  permissions: string[];
  created_at: string;
  updated_at: string;
};

type OperatorAccount = {
  id: string;
  username: string;
  email: string;
  role_id: string;
  role_code: string;
  role_name: string;
  status: "active" | "disabled" | "pending";
  must_change_password: boolean;
  avatar_url: string;
  created_at: string;
  updated_at: string;
};

type AuditLog = {
  id: string;
  scope: "operator" | "merchant";
  shop_id: string;
  actor_id: string;
  action: string;
  target_type: string;
  target_id: string;
  detail: Record<string, unknown>; // 已经是 JSON 对象
  ip: string;
  user_agent: string;
  created_at: string;
};

type CatalogAuditLog = {
  id: string;
  actor_id: string;
  action: string;
  target_type: "category" | "brand" | "spec_group" | "spec_value" | "attribute" | "attribute_option";
  target_id: string;
  detail: Record<string, unknown>; // 已经是 JSON 对象
  ip: string;
  user_agent: string;
  created_at: string;
};

type OperatorProduct = {
  id: string;
  shop_id: string;
  shop_name: string;
  shop_logo_url: string;
  name: string;
  subtitle: string;
  status: "draft" | "on_sale" | "off_shelf";
  archived: boolean;
  forced_off_shelf: boolean;
  cover_image_url: string;
  min_price_cents: number;
  max_price_cents: number;
  sku_count: number;
  created_at: string;
  updated_at: string;
};
```

类目、品牌、规格、参数类型见 `src/api/types.ts`；字段有冲突时以 runeshop 为准。

### 6.4 错误码

| code | 含义 | 前端动作 |
|---|---|---|
| 0 | 成功 | —— |
| 1001 | 用户名/密码错误或未激活 | 留在登录页，表单提示 |
| 1002 | 未登录 / 会话失效 / 跨端 | 重新探测会话，回登录页 |
| 1003 | 参数不合法 | 表单内联提示 |
| 1004 | 名称 / 唯一值被占用 | 提示更换，保留表单 |
| 1005 | 没有权限 | 隐藏入口 / 按钮；提示无权限 |
| 1006 | 状态已变更 / 对象已被占用 | 刷新对应数据 |
| 1007 | 尝试次数过多 | 提示稍后再试 |
| 1008 | 需要改初始密码 | 跳改密页；只允许 /me、改密、登出 |
| 5000 | 服务不可用 / 内部错误 | 通用错误 + 重试入口 |

## 7. 请求与认证

1. 只用相对路径 `/api/...`，不要写死 `http://localhost:8080`。
2. 不加 CORS；NSH web 的 Cookie 只发给页面自己的 origin，靠 Caddy 同源代理。
3. `fetch` 用默认 `credentials: "same-origin"`；token 不放进 JS。
4. 响应先按 JSON 解析；解析失败就是传输错误。
5. 统一 `request<T>`：`code !== 0` 抛 `ApiError(code, message, trace_id)`。
6. 登录成功后调 `/me` 拿用户；不要把用户信息存 localStorage。
7. 登出无论服务端怎么返回，本地状态都清。
8. 权限判断走 `auth.hasPermission`，先处理 `"*"`。

## 8. 已知坑

1. **`localhost` 和 `127.0.0.1` 是两个 Cookie host**；开发只用 `localhost`。
2. **Caddy `handle_path` 会剥 `/api`**；前端不要重复加前缀。
3. **业务失败是 HTTP 200**；`response.ok` 不代表成功。
4. **`meta` 是 `{}` 不是 `null`**；分页字段可能缺省。
5. **NSH 组件体只跑一次**；顶层条件分支用 `{() => { ... }}` 或 `<If>`。
6. **headless 原生测试没有页面 URL**；相对 `fetch` 不工作，跑 `nsh test --target web`。
7. **nsh-icon 版本要 pin 0.2.2**；0.2.3 会带两个 nsh-core。
8. **`ContentDialog` 居中靠 `m-auto + translate`**；修改动画不要再加缩放或位移，退场由 `closing` 控制。
9. **模态打开时侧栏不可操作**；测试要先关详情再导航，这是模态的正常行为。
10. **图片字段**：商户详情已接头像 / 店铺 Logo / 店铺简介；列表接口仍是旧字段，暂不在列表加图片。
11. **没有删除商户接口**：只有账号冻结 / 解冻和店铺冻结 / 解冻；删除账号会涉及订单、店铺、审计，先不做。
12. **动作按钮权限还没全部隐藏**：侧栏入口已经改用 `*.view`；类目 / 品牌的创建、编辑、删除按钮仍主要靠服务端拦截，接角色前要补齐。
13. **开发端口**：nsh `8790`、Caddy `5173`、gateway `8080`、identity `50051`；页面看 `5173`，接口经 `/api`。
14. **网关重编译时页面会 502**：identity / gateway 的 cargo-watch 重启期间，`/api` 会短暂不可用；看 `/tmp/opencode/dev.log` 里的「网关已启动」。

## 9. 下一步

1. 更新 `runeshop/AGENTS.md` 里过时的 operator 口径。
2. 仪表盘 / 经营数据：需要先定指标和后端接口。

## 10. 验收清单

- [ ] `nsh check` 通过
- [ ] `nsh test --target web` 通过
- [ ] 列表不出现 UUID，行高 48
- [ ] 详情 720、表单 520、确认 420，位置居中
- [ ] 模态打开 / 关闭只有轻微淡入淡出，不抖动
- [ ] 所有模态框右上角有 X
- [ ] `root` 能登录并看到所有业务域
- [ ] `reviewer1` 只看到有权限的入口和按钮
- [ ] 审核通过 / 拒绝、店铺冻结 / 解冻都有成功提示和失败提示
- [ ] 商品强制下架 / 解除 / 监管历史都有成功提示和失败提示
- [ ] 角色组新建 / 编辑 / 删除、运营账号新建 / 换组 / 停用 / 重置密码都有成功和失败提示
- [ ] 商户列表、店铺列表：状态筛选、搜索、分页、详情和冻结 / 解冻都正常
- [ ] 审计日志两个页签、筛选、分页和明细都能正常使用
- [ ] 类目参数新建 / 编辑 / 删除、参数选项增删改和删除守卫都正常
- [ ] 未登录访问 `/me` 返回 `1002`，页面回登录页
- [ ] 全程 `localhost:5173`，gateway 不需要 CORS

## 11. 后端最新（2026-12-07）

### 权限码

运营端权限目录现在 43 条，角色组界面用 `GET /operator/permissions` 拉取。

本次新增：

```
merchant.freeze / merchant.unfreeze
product.view / product.force_off_shelf / product.allow_publish
operator.role.manage / operator.account.manage / audit.view
```

### 关键行为

- `/operator/auth/me` 多返回 `must_change_password`
- 初始密码未改时，业务接口返回 `1008`，不是 `1005`
- 商户冻结只影响一个账号，不影响整店和员工
- 店铺冻结只影响店铺对外营业，不删除商品和订单；运营端没有删除店铺接口
- 店铺列表 `keyword` 匹配店名 / 简介；状态只有 `active` / `frozen`
- 商品强制下架后，商家不能直接重新上架；运营解除后商家再自己上架
- 类目参数名 1–64 字，选项值 1–64 字；排序非负
- 只有 `select` 参数有选项；参数被商品使用后不能改输入类型或删除
- 参数还有选项时不能改成 `text` / `number`，要先删选项
- 类目参数页需要 `attribute.view`；左侧类目列表还需要 `category.view`
- 审计 `detail` 已经是 JSON 对象，不要二次 `JSON.parse`
- 角色组 / 运营账号的 `permissions` 是字符串数组；`super_admin` 返回 `["*"]`
- 受保护角色不能改 / 删；组里有账号时不能删
- 角色组名称 2–32 字；创建角色组只能分配 `assignable: true` 的权限
- 运营账号用户名 3–32 字，密码 8–128 字；创建后 `must_change_password = true`
- 停用账号会立即踢掉登录；重置密码也会踢会话，并重新要求首次改密
- `super_admin` 账号不能换组、停用或重置密码，前端隐藏动作，后端也会拒绝

### 审计（2026-12-08）

- 身份审计 `GET /operator/audit-logs`：`scope = operator`，支持
  `action` / `actor_id` / `shop_id` / `target_type` / `target_id` / `from` / `to`
- 内容审计 `GET /operator/catalog-audit-logs`：类目 / 品牌 / 规格组 / 规格值 /
  参数 / 参数选项，以及商户商品创建 / 编辑 / 图集 / 参数 / 改价 / 上下架 / 归档 / 恢复、
  SKU 新增 / 修改 / 删除 / 改价；写操作与审计在同一事务
- 商户商品动作的 `actor_id` 是商户账号，`detail.shop_id` 是店铺
- 过滤参数都可省略；`from` / `to` 用 RFC3339；
  非法 UUID / 时间 / `from > to` → `1003`
- 商品监管历史仍在 `GET /operator/products/{id}/moderation-logs`，暂未并入审计
- 运营端审计页：身份 / 内容双页签；日期按天筛选，前端转成 `当天 00:00:00` / `23:59:59` 的 UTC RFC3339
- 审计列表只显示操作者 / 目标的短 ID，完整 UUID 放详情；未知操作码保留原始 code

后端提交：`6d838ed`（身份审计第一批）→ `0afc403`（内容审计 + 类目）→
`e7d17b4`（字典全量）→ `bcb17c2`（查询过滤）。

### 列表搜索（2026-12-07）

- 入驻申请：`keyword` = 店铺名 / 用户名 / 邮箱
- 商户列表：`keyword` = 用户名 / 邮箱 / 昵称 / 店铺名；`role=owner|staff`
- 店铺列表：`keyword` = 店名 / 简介
- 商品监管：`keyword` = 商品名 / 副标题 / SKU 编码
- 关键词大小写不敏感，空串 = 不过滤；非法 `role` / `status` → `1003`

### 接口清单

见 §6.2 中标 ★ 的行；完整字段和错误码以 `../runeshop/AGENTS.md` §7 为准。
