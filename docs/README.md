# Dunlin Mail

> **Light mail, long flight.** / 轻盈邮件，飞得更远。

Dunlin Mail（滨鹬邮箱）是一款规划中的本地优先桌面邮件客户端。用户可以在电脑上全文检索邮件，或授权 AI 自动整理新信，查看每次处理的原因并撤销。Dunlin 不提供、代理或托管 AI 模型；用户可以自配远程服务或本地模型，也可以不用 AI。

**当前状态：PRD v0.8 评审稿，待技术验证。** 下列内容是交付目标，不是已实现功能或实测结论。

## 界面与品牌

[打开智能看板交互原型](./ui/index.html) · [主题选择](./ui/dashboard-themes.png) · [批量整理预览](./ui/dashboard-plan.png) · [品牌图标](../assets/branding/dunlin-mail-brand.png)

![Dunlin Mail 智能看板](./ui/dashboard-light.png)

直接在浏览器里打开 `docs/ui/index.html`。智能看板默认开启。点击左侧「收件箱」可临时使用三栏视图。要将三栏设为启动页，在「偏好设置」关闭「启用智能看板并设为首页」。右上方调色板可更换主题。

| 主题组 | 蓝色系 | 黑白系 |
|---|---|---|
| 浅色 | [蓝白 · 默认](./ui/dashboard-light.png) | [纯白](./ui/dashboard-white.png) |
| 深色 | [深蓝](./ui/dashboard-dark.png) | [纯黑](./ui/dashboard-black.png) |

### 在看板里试用

- **从简报处理待办**。点击「待复核」查看原信，选择加入待回复或无需跟进。打开「待回复」可手写、预览 AI 回复或编辑草稿。保存草稿后待办仍然保留，点勾号才算完成。
- **用指令处理一组邮件**。按 `Ctrl+J` 聚焦指令框。试试「总结今天的未读邮件」「给陈知夏起草回复」「归档今天的订阅邮件」或「明早提醒我处理待回复邮件」。整理前可以展开原信、修改草稿、去掉不需要的邮件，再确认。结果旁可撤销本批。
- **手动操作**。点发件人头像多选，或点每行的「更多操作」归档、加星标、设置稍后处理。顶栏 `/` 搜索可用 `body:合同`。点「全部邮件」能找回已完成、已归档或稍后处理的邮件。
- **管理自动整理**。进入「Agent 活动」选择账号、查看原信、模拟收信、暂停或撤销。首页偏好和自动整理权限分开管理。

原型使用虚构账号、固定日期、预设摘要及有限的指令匹配规则。不会连接真实邮箱、模型或外部 MCP，也不会发信或触发系统提醒。浏览器在允许本地存储时记住主题、看板开关、列表密度与各邮箱的通知偏好。刷新页面会重置邮件、草稿、活动和模拟授权。

### 让已连接的 Agent 独占通知

打开顶部铃铛或「偏好设置 → 通知设置」，选中邮箱，开启「仅由已连接的 Agent 通知」并选定接收者。接管生效后，Dunlin 保留未读角标，系统弹窗和声音由这一个 Agent 负责。新邮件和稍后到期提醒都遵循该设置。

- 独占默认关闭。开启后若指定 Agent 在接管前断连或无法接收，默认静默。可另开「接管失败时改用本机提醒」。
- 在原型里切换模拟连接状态，点击「测试通知」查看去向。也可以在「自动整理」中模拟收到订阅周报。仅在本地演示，不会发出系统通知或连接真实 Agent。
- [通知设置预览](./ui/notifications.png) · [PRD 通知规则](./PRD.md#fr-24-通知--托盘--未读角标)

## 首版目标 · Windows v0.0.1

| 必须交付 | 通过条件 |
|---|---|
| 国内四类邮箱 | QQ、163、126、腾讯企业邮分别用真实测试账号通过接入、收信、阅读、离线检索及恢复，4/4，缺一不可。 |
| MCP 全文搜索 | `search_messages` 与桌面、CLI 共用本地索引，支持中英文正文、主题、地址、附件名和组合过滤；显示索引覆盖，离线可搜已索引内容，无需模型。 |
| L2 自动整理 | AI 默认关闭，启用后默认 L1；用户按账号试跑并授权 L2，新信自动分类、加标签、标为待回复、本地归档或稍后提醒。可复核、暂停、撤销，不自动发信、删除或修改服务器邮件。 |

首版默认打开智能看板，保留三栏收件箱、安全阅读、本地回复草稿和活动中心。未授权模型时看板使用本地规则分组。所有已交付业务能力必须注册为 MCP 工具；内置 AI 与外部 MCP 独立授权，共用权限检查与审计。完整撰写、发送、服务端整理、审批队列、国际邮箱和搜索增强在 Beta 交付。

## 文档

- [Windows v0.0.1 开发任务清单](./TASKS.md)
- [产品需求文档 v0.8](./PRD.md) · [功能分期](./PRD.md#43-功能清单总览) · [全文搜索](./PRD.md#fr-25-本地全文搜索) · [L2 功能](./PRD.md#fr-58-自主等级与自动整理) · [验收计划](./PRD.md#11-验收与测试计划)
- [ADR-0001：UI 路线](./adr/0001-ui-stack.md)
- [ADR-0002：MCP-first Agentic 架构](./adr/0002-mcp-first-agentic.md)
- [ADR-0003：平台与发布顺序](./adr/0003-platform-roadmap.md)
- [ADR-0004：Windows 代码签名策略](./adr/0004-release-signing.md)
- [Wino Mail 对照手册与记录表](./benchmarks/wino-baseline.md) · Dunlin 上线后，可在合适的 Windows 设备上选做。当前机器不测，对照不作为任何版本的发布条件。
- [品牌资产](../assets/branding/)

## 技术路线与版本

- **自研**：Tauri 2 + Rust + React 19 + TypeScript + shadcn/ui（Tailwind CSS），SQLCipher + SQLite FTS5。参考 [OpenWren](https://github.com/VinceGHER/openwren)，不 fork 整仓。
- **接入**：国内授权码向导；Gmail / Outlook 等适用时优先 OAuth，iCloud 使用 App 专用密码。首版不做遥测，后续仅考虑自愿开启的匿名统计。
- **性能目标**：IDLE 前台新信 p95 ≤ 5 秒，唤醒/网络恢复后补拉 ≤ 10 秒。按 [Dunlin 自身测试计划](./PRD.md#113-性能测试)独立验收；硬件不足的项目标为“待测”，不能用对照成绩代替达标证据。
- **Windows**：v0.0.1 MVP → v0.0.2 Beta（含基础日历/联系人）→ v0.0.3 Stable。前两版不签名并提供 SHA256；稳定版优先 SignPath Foundation，备选 Certum OSS 或 Microsoft Store。域名/商标正式投入后置。
- **后续**：桌面稳定后 v0.1.0 HarmonyOS（ArkTS/ArkUI + Rust NAPI）→ v0.1.x Android/iOS → v0.2.0+ macOS/Linux、PGP 插件。

## 参考与许可

[shadcn/ui](https://ui.shadcn.com/) · [shadcn Design](https://www.shadcndesign.com/) · [GPUI Kit](https://gpui-kit.com/)（视觉参考） · [Apache-2.0](../LICENSE)
