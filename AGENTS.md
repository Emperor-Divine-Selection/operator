# operator — runeshop 运营端

> 这份文档是 operator 仓库的 **agent 工作说明 + 局部规格**，不是 runeshop 的复制品。
> 后端契约的唯一真相是 `../runeshop/AGENTS.md` 的 §5 / §6 / §7；本文件只记录 operator 自己的决定和容易踩的坑。
> 最后更新：2026-11-28

## 0. 当前状态

- 2026-11-28：用 `nsh init operator --template ts` 生成，nsh 0.7.2；目前只有模板自带的计数器 demo。
- 还没接任何 runeshop 接口；还没 `git init`；目录里只有 `App.tsx`、`App.test.tsx`、`nsh.json`、`tsconfig.json`、`.nsh/`。
- 后端已就绪：identity `:50051`、gateway `:8080`；入驻审核链路已打通（commit `17e9377`）。
- 下一刀：运营端登录 + 入驻审核列表 / 通过 / 拒绝。

## 1. 定位与边界

**是什么**

- runeshop 的运营后台，第一版只做「运营登录 + 商户入驻审核」。
- 它是后端契约的可视化探针：让 `gateway ↔ identity` 的认证、权限、分页、错误码在界面上真正跑一遍。
- 这是学习项目，主要目标是**学透服务间通信**；前端越薄，后端切片推进越快。

**不是什么**

- 不是申请人提交页 —— `POST /merchant/applications` 是公开接口，属于申请人侧。
- 不是商家中心 / 用户商店；那分别是 `merchant/` 和 `storefront/`。
- 不碰后端代码；契约以 runeshop 文档为准。
- 不做 SSR / 移动端 / 通用后台框架；先把一条链路跑通。

**独立性**

- 与 `runeshop/` 平级，独立 git 仓库；不放进 `runeshop/crates/`。
- 不引入 bun / Vite：构建、测试、dev server 都由 `nsh` 管。

## 2. 技术栈

| 项 | 选择 | 说明 |
|---|---|---|
| 运行时 / 构建 | NSH 0.7.2 | `nsh run` / `nsh build` / `nsh test` / `nsh check` |
| 语言 | TSX | 模板自带 `signal`、`mount`；不是 React |
| 目标 | `web` | `nsh run --target web`，浏览器里跑 |
| UI | NSH 内置组件 | `View` / `Text` / `Button` / `Input` / `Dialog` 等；不要引入 React 组件库 |
| 图标 | `nsh-icon` + Tabler | `nsh add nsh-icon@=0.2.2` / `nsh add nsh-icon-tabler@=0.2.2`；颜色用 `text-*` |
| 样式 | 主题 token | `nsh.json` 的 light/dark token；暗夜秘仪 + 白昼秘仪，不在组件里散写颜色 |
| 状态 | `signal` | 全局只放会话 / 主题；服务器数据用页面级 `resource` |
| 路由 | `NavStack` | `router/routes.ts` 定义 route，`components/Routes.tsx` 映射页面；不是 URL 路由 |

> 主题与图标：
> - 颜色优先用 `bg-background` / `bg-card` / `bg-muted` / `text-foreground` / `text-muted-foreground` / `border-border` / `text-primary` 等 token；状态色集中在 `StatusBadge`。
> - 图标用 `nsh-icon` + `nsh-icon-tabler`：`import { Icon } from "nsh-icon"; import { Moon } from "nsh-icon-tabler";`，颜色用 `class="text-*"`；不要用 emoji、本地 SVG 或 React 图标库。
> - NSH 0.7.2 必须 pin `0.2.2`：0.2.3 依赖 nsh-core 0.8，会和 0.7.2 撞版本。web test 前先 `rustup target add wasm32-unknown-unknown`。
> - 明暗切换走 `stores/theme.ts` 的 `setColorScheme` + `Storage` 持久化。
> - 全局反馈用 `stores/toast.ts` 的 `toast.success/error/info`；`ToastHost` 已挂在 App，固定右上角，不要再手写 alert。

> 注意：`runeshop/AGENTS.md` §17 还写着 operator 是 Vue 3.5 + Vite + Naive UI，那是 2026-11-28 之前的旧口径；operator 实际已经改为 NSH TSX。以本文件为准，runeshop §17 待同步。

## 3. 运行与开发

```bash
# 后端（runeshop 仓库，已跑）
# identity :50051 / gateway :8080

# 前端 dev server（默认从 8790 开始，显式固定）
cd ~/Projects/operator
nsh run --target web --port 8790

# 另一个终端：同源代理
caddy run --config ~/Projects/operator/dev/Caddyfile
# 打开 http://localhost:5173/
```

`dev/Caddyfile`：

```caddyfile
http://localhost:5173 {
    handle_path /api/* {
        reverse_proxy 127.0.0.1:8080
    }
    handle {
        reverse_proxy 127.0.0.1:8790
    }
}
```

- 安装 Caddy：`sudo pacman -S caddy`
- **全程只用 `localhost`**，不要混用 `127.0.0.1`；Cookie 按 host 存，混用等于两套登录态。
- 检查 / 测试：`nsh check`、`nsh test --target web`
- 测试账号：`root / pass1234`（super_admin，`permissions: ["*"]`）；`reviewer1 / pass1234`（reviewer）

## 4. 目录结构（目标）

```text
operator/
├── App.tsx                 # 入口：认证门（loading / login / app / error）
├── src/
│   ├── api/
│   │   ├── types.ts        # 信封 / 领域类型
│   │   ├── client.ts       # fetch 封装：解析信封、code 分支
│   │   ├── operator-auth.ts        # me / login / logout
│   │   ├── merchant-applications.ts # list / approve / reject
│   │   └── merchant-invites.ts     # 待激活列表 / 重发邀请
│   ├── stores/
│   │   ├── auth.ts         # 全局会话状态：me / signIn / signOut
│   │   ├── theme.ts        # 明暗模式 + Storage 持久化
│   │   └── toast.ts        # ToastManager + success/error/info
│   ├── router/
│   │   └── routes.ts       # Route 类型 + 初始路由
│   ├── layouts/
│   │   └── AppShell.tsx    # 纯组装：侧栏 / 顶栏 / 路由
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Applications.tsx
│   │   ├── ApplicationDetail.tsx
│   │   └── Activation.tsx  # 待激活商户 + 重发邀请
│   ├── components/
│   │   ├── Routes.tsx      # NavStack 映射
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   ├── StatusBadge.tsx
│   │   └── ToastHost.tsx   # 右上角 toast 容器
│   └── utils/
│       └── format.ts       # 纯函数：时间格式化
├── dev/Caddyfile
├── App.test.tsx
├── nsh.json
└── tsconfig.json
```

原则：**先单文件跑通，再按上面的边界拆**；不要为了目录好看提前抽象。

`stores/` 只放全局会话 / 全局 UI 状态；审核列表这类服务器数据用页面级 `resource`，不要塞进 store。

## 5. 后端契约（唯一真相：runeshop/AGENTS.md §5–§7）

> 这里只放 operator 用得到的部分；字段和错误码有冲突时，以 runeshop §5–§7 为准。
> 契约变更流程：先改 runeshop 文档和 gateway，再同步本文件与前端类型。

### 5.1 信封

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

- 成功 `code: 0`；业务失败也是 **HTTP 200**，只能看 `code`
- `data` 失败恒为 `null`；列表为空是 `[]`
- `meta` 没有分页时是 `{}`，不是 `null`
- 时间 RFC3339 UTC；ID 是 UUID v7

### 5.2 运营端接口

| 方法 | gateway 路径 | 权限 | 成功 | 常见失败 |
|---|---|---|---|---|
| POST | `/operator/auth/login` | 公开 | `code:0` + `session_operator` Cookie | `1001` 密码错/未激活；`1002` 停用 |
| GET | `/operator/auth/me` | 登录 | `{id, username, email, role, permissions}` | `1002` |
| POST | `/operator/auth/logout` | 登录 | `code:0`，清 Cookie，幂等 | —— |
| GET | `/operator/merchant-applications` | `merchant_application.list` | `data: MerchantApplication[]` + `meta:{total,page,page_size}` | `1005`、`1003` |
| POST | `/operator/merchant-applications/{id}/approve` | `merchant_application.review` | `{merchant_id}` | `1006` 已处理、`1004` 重名 |
| POST | `/operator/merchant-applications/{id}/reject` | `merchant_application.review` | `null` | `1003` 原因为空、`1006` 已处理 |

- 前端路径统一加 `/api` 前缀（Caddy 会剥掉）：`/api/operator/...`
- 列表参数：`?status=pending|approved|rejected&page=1&page_size=20`；空串 = 全部
- `reviewer_id` 由 gateway 从 token 填，前端不传
- 没有详情接口；列表行已经带全部字段，详情用抽屉/弹窗展示行数据即可

### 5.3 类型

```ts
type OperatorMe = {
  id: string;
  username: string;
  email: string;
  role: "operator";
  permissions: string[];
};

type ApplicationStatus = "pending" | "approved" | "rejected" | "unspecified";

type MerchantApplication = {
  id: string;
  shop_name: string;
  username: string;
  email: string;
  status: ApplicationStatus;
  review_note: string;   // 未拒绝时 ""
  created_at: string;    // RFC3339
  reviewed_at: string;   // "" = 未审核
};
```

### 5.4 错误码

| code | 含义 | 前端动作 |
|---|---|---|
| 0 | 成功 | —— |
| 1001 | 用户名/密码错误或未激活 | 登录表单提示，留在登录页 |
| 1002 | 未登录 / 失效 / 跨端 | 跳登录页（已经在登录页就不跳） |
| 1003 | 参数不合法 | 表单标红 |
| 1004 | 已被占用 | 表单 / 弹窗提示更换 |
| 1005 | 无权限 | 隐藏入口 + 提示；服务端仍会拦 |
| 1006 | 状态已变更 | 刷新列表 |
| 5000 | 服务不可用 / 内部错误 | 通用错误提示 |

## 6. 请求与认证约定

1. **只用相对路径 `/api/...`**，不写 `http://localhost:8080`。
2. **不要加 CORS**。NSH web 的 Cookie 只发给页面自己的 origin；靠 `credentials: "include"` 跨源不可靠。
3. `fetch` 用默认 `credentials: "same-origin"`；不需要把 token 放进 JS。
4. 每个响应先按 JSON 解析：**解析失败 = 传输层错误**（gateway 在 JSON 体不合法时可能直接返 400/415/422 纯文本）。
5. 统一 `request<T>`：`code !== 0` 抛 `ApiError`（带 `code` / `message` / `trace_id`），调用方按 `code` 分支。
6. `1002` 统一处理：清空 `currentUser`，切回登录页；登录页自身不跳。
7. 登录成功后**不要**把用户信息塞进本地存储；调 `/me` 拿唯一真相。
8. 登出无论服务端返回什么都清本地状态；服务端本身是幂等的。
9. 权限判断：`permissions.includes("*") || permissions.includes("merchant_application.list")` / `.review`；隐藏按钮只是体验，服务端还会再拦。

## 7. 页面与交互

### 登录页

- 字段：用户名、密码；提交时禁用按钮，防重复提交。
- `1001` 显示「用户名或密码错误」；`1003` 标红；`5000` 通用错误。
- 成功后调用 `bootstrap()`（`/me`）再进列表；不要直接信任登录响应里的用户信息（它只回 `code:0`）。

### 审核列表

- 默认 `status=pending`；顶部 tab：待审 / 已通过 / 已拒绝 / 全部。
- 分页读 `meta.total/page/page_size`；切 tab 重置到第 1 页。
- 列：店铺名、用户名、邮箱、状态、提交时间；行点击打开详情抽屉。
- 详情抽屉展示行内全部字段 + `review_note` / `reviewed_at`；**不发详情请求**。
- 空列表显示「暂无申请」；加载中显示骨架或文案；请求失败显示重试。
- 无 `merchant_application.list` 权限：显示无权限页，不拉列表。

### 通过 / 拒绝

- 通过：确认弹窗 → `POST .../approve`；成功后刷新列表 + toast。
- 拒绝：弹窗里必须填原因（`trim()` 后非空）→ `POST .../reject`；`1003` 在弹窗内提示。
- `1006`：提示「该申请已被处理」，关闭弹窗并刷新列表。
- `1004`：提示重名，保留弹窗让用户看清原因。
- 无 `merchant_application.review` 权限：不显示通过/拒绝按钮。

### 登出

- 顶栏显示当前用户名 / 角色；登出按钮调 `/logout` 后切回登录页。
- 不要在登出失败时把用户留在页面；本地状态先清。

## 8. 代码约定

- TypeScript 严格模式；API 响应必须有明确类型，不用 `any`。
- 请求层只做「解析 + 抛错」；页面层只做「状态 + 交互」，不要把 `fetch` 散落在组件里。
- 小函数、卫兵写法；错误不要静默吞掉，至少映射成用户可读文案。
- 组件用函数式 + `signal`；派生值用函数读取，不手动同步多份状态。
- 优先用 NSH 内置组件和 `class` 工具类；不要为了一个按钮引入外部 UI 库。
- 测试用 `nsh/test`：`open("./App.tsx", { network: ... })`、`app.press(...)`、`expect(app.texts())`；网络层用 `open` 的 `network` 桩，不要自己 mock `fetch`。跑 `nsh test --target web`。
- 提交信息用中文、动词开头，和 runeshop 保持一致；第一版跑通立刻 commit，别攒大提交。

## 9. 已知坑

1. **NSH web 的 Cookie 只认同源**：不要走 CORS + `credentials: "include"`；用 Caddy 同源代理。
2. **Caddy `handle_path` 会剥 `/api`**：前端 `/api/operator/...` → gateway `/operator/...`；不要在前端再加 `/operator` 之外的重复前缀。
3. **`localhost` 和 `127.0.0.1` 是两个 Cookie host**：开发全程只用 `localhost`。
4. **业务失败是 HTTP 200**：`response.ok` 不代表成功，必须看 `code`。
5. **请求体缺字段会被 axum 提前拒绝**：返 400/415/422 纯文本，不是信封；按传输错误处理。
6. **`meta` 是 `{}` 不是 `null`**；分页字段可能缺省，读 `meta.total` 前先兜底。
7. **没有详情接口**：不要自己发明 `GET /merchant-applications/{id}`。
8. **`permissions` 可能是 `["*"]`**：不要只匹配具体权限码。
9. **不要做申请人提交界面**：公开接口属于申请人侧，运营端不做。
10. **runeshop §17 的 Vue 口径已过时**：operator 以本文件的 NSH TSX 为准；改 runeshop 文档时一并修正。
11. **NSH 组件体只跑一次**：在组件体里读 `signal` 再 `if` 不会随变化重跑；顶层条件分支用 `{() => { ... }}` 或 `<If>`，让它是响应式绑定。
12. **headless 原生测试没有页面 URL**：相对路径 `fetch` 不工作；测试跑 `nsh test --target web`，或在浏览器里验证。
13. **nsh-icon 版本**：NSH 0.7.2 用 `nsh-icon@=0.2.2` / `nsh-icon-tabler@=0.2.2`；0.2.3 依赖 nsh-core 0.8，会撞两个 nsh-core。`nsh test --target web` 前先 `rustup target add wasm32-unknown-unknown`。

## 10. 下一步

- [ ] `git init` + 提交 TSX 模板
- [ ] `dev/Caddyfile` + 启动脚本
- [ ] `src/api/types.ts` / `client.ts` / `operator-auth.ts` / `merchant-applications.ts`
- [ ] 启动时 `/me` 探测 + 登录页 + 登出
- [ ] 审核列表：tab / 分页 / 详情页
- [ ] 通过 / 拒绝 + 权限隐藏 + 错误码
- [ ] `nsh check` / `nsh test --target web` + 手工验收
- [ ] 第一版跑通后 commit

## 11. 验收清单

- [ ] `nsh check` 通过
- [ ] `nsh test --target web` 通过
- [ ] `root` 登录 → 看到 pending 列表 → 通过一条 → 状态变 approved
- [ ] `reviewer1` 登录 → 能看列表 / 审批；无权限入口按预期隐藏
- [ ] 未登录访问 → `1002` → 登录页；登录后刷新仍保持登录
- [ ] 登出后再访问 `/me` → `1002`
- [ ] 全程 `localhost:5173`，gateway 无 CORS 改动
