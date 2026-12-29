# ADR-0003: 平台与发布顺序 — Windows 桌面优先 → HarmonyOS → Android/iOS → macOS/Linux

- **状态**：已采纳（2026-12-28）
- **决策者**：项目所有者
- **相关**：[PRD v0.9](../PRD.md) §4.1 / §5.11 / §9.1 · [FR-27 邮件待办与生命周期](../PRD.md#fr-27-邮件待办与生命周期)

## 背景

- 用户当前只有 Windows 设备，没有 macOS/Linux 设备。
- 用户要求：先把 Windows 桌面端从 MVP 做到稳定版，再开始移动端；移动端**先适配鸿蒙（HarmonyOS）**，鸿蒙稳定后再考虑 Android/iOS，最后 macOS/Linux。
- 截至 2026-12，**Tauri 官方主线没有正式支持 HarmonyOS**；社区 `feat/open-harmony` 分支（tauri/tao/wry）未合并，多个 fork 可跑通“ArkTS 壳 + Rust cdylib + ArkWeb”但属实验性，需要固定 fork/commit、自行签名，不适合稳定版。

## 决策

1. **版本顺序**
   - v0.0.1：Windows 桌面 MVP。QQ、163、126、腾讯企业邮必须分别通过（4/4）；MCP 与桌面、CLI 共用本地全文搜索；首版包含可执行的 L2 自动整理、独立授权、审计和撤销。国际邮箱可试验，不抵扣四项验收。
     - FR-27（AC-35～40）：从原信派生可独立追踪的多项待办，不做通用项目管理。AI 提出有依据的下一步，用户审阅决定；L2 的 A1～A5 中仅 A2 可幂等维护默认待回复项，不自动完成或改期。任务到期提醒纳入按邮箱独占通知，保存草稿不等于发送或完成。
   - v0.0.2：Windows 桌面 Beta。补齐完整撰写与发送、服务端整理、发送/删除审批、搜索增强、规则、代理、Gmail/Outlook/iCloud、日历/联系人基础和 AI 简报。各版新增能力同步提供 MCP 工具。
     - FR-27（AC-41～42）：接入经用户审批的真实发送，支持等待回信与多封邮件关联跟进。
   - v0.0.3：Windows 桌面 Stable（性能/稳定性、签名、自动更新、Google OAuth/CASA 准备）。
   - v0.1.0：HarmonyOS 移动端 MVP（桌面 Stable 之后）。
   - v0.1.x：Android / iOS（鸿蒙稳定之后）。
   - v0.2.0+：macOS / Linux、PGP 插件、扩展。
2. **HarmonyOS 技术路线**
   - 推荐：**ArkTS/ArkUI 原生 UI + Rust core（NAPI：`napi-ohos` / `ohos-rs`）**；桌面 Rust core 通过 C ABI/NAPI 暴露给 ArkTS；DevEco Studio 构建/签名 HAP。
   - Tauri OHOS 分支仅作原型/实验，不作为稳定版依赖；不假设桌面 React UI 可直接复用。
   - Rust core 必须保持 UI 无关、平台无关；为 NAPI 暴露稳定接口。
3. **Android/iOS**
   - 鸿蒙稳定后再启动；可评估 Tauri 2 mobile + React 复用，或原生 UI + Rust core。
   - iOS 构建需 macOS + Xcode 或云端 macOS CI。
4. **macOS/Linux**
   - 设备到位后再做；保持 Tauri 桌面跨平台能力。

## 后果

**正面**
- 资源集中在 Windows 桌面，先把核心邮件、MCP、Agentic AI、稳定性做好。
- 鸿蒙优先符合用户市场选择；Rust core 可跨端复用。
- 避免在 Tauri 未支持鸿蒙时被实验分支绑架。

**负面 / 需接受**
- HarmonyOS 需要新的 ArkTS UI（不能直接复用 React/shadcn 组件）；移动端工期约 +10–14 周。
- Rust core 需要额外维护 NAPI 导出层与平台适配（keyring、文件、socket、网络、通知）。
- Android/iOS 更晚；macOS/Linux 更晚。

## 备选方案（已拒绝）

- **基于 Tauri `feat/open-harmony` fork 直接做 HarmonyOS 稳定版**：实验性、未合并、需固定 fork/commit、签名/插件不完整；风险高，拒绝作为稳定方案（可做原型）。
- **先做 Android/iOS 再做鸿蒙**：与用户“先鸿蒙”要求冲突；拒绝。
- **桌面未稳定就启动移动端**：会导致核心邮件/MCP/同步不稳；拒绝。
