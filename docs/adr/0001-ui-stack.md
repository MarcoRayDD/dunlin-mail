# ADR-0001: UI 技术路线 — Tauri 2 + React 19 + shadcn/ui

- **状态**：已采纳（2026-12-25）
- **决策者**：项目所有者
- **相关**：[PRD](../PRD.md) · [README](../README.md)

## 背景

Dunlin Mail 是一款 Windows 优先、本地优先、轻量、现代 UI 的桌面邮件客户端，需要同时满足：

- 富文本写信、HTML 邮件安全渲染、中文输入法（IME）体验
- 多账户同步、本地搜索、系统通知/托盘、OAuth 系统浏览器回跳
- 内置 MCP/CLI 与审批/审计
- 单人/小团队在 6–9 个月内交付 v1

在 v0.2 阶段评估过 **Rust + GPUI**（Zed 的 GPU 加速 UI 框架，WaftMail 采用）作为 Tauri + React 的替代方案。本文记录评估结论与最终决策。

## 评估：Rust + GPUI

**优点**
- 原生 GPU 渲染（Windows DirectX 11 / macOS Metal / Linux Vulkan），无 WebView、无 IPC 序列化
- 内存与启动性能上限高；长列表/大邮箱场景流畅
- 与 Rust 同步引擎同地址空间

**风险（截至 2026-12）**
1. **框架 pre-1.0**：crates.io 0.2.x；官方明确 minor 版本之间可能有破坏性变更；2026-12 刚做过 crate 重命名；`main` 与 crates.io 版本存在差异；AccessKit 合并晚于 0.2.2。
2. **Windows 中文 IME**：Windows 后端为 Win32 + D3D11 + DirectWrite，但仍有中文 IME 垂直偏移、composition 结束、窗口焦点抢占、光标样式延迟、文件拖出缺失等 issue；中文邮件客户端对 IME 极敏感。
3. **控件层**：GPUI 核心不提供开箱即用的文本输入框；官方 `input.rs` 示例约 778 行（IME、UTF-16 选区、字素边界、剪贴板、拖拽选择）。GPUI Kit 1.0（75+ 组件、AccessKit、UI 测试）可缓解，但仍是 pre-1.0 框架之上的额外依赖；富文本编辑器仍需自研。
4. **HTML 邮件渲染**：GPUI 没有浏览器引擎；只能嵌 WebView2（GPUI Kit WebView 实验性）或自写 HTML→GPUI 渲染子集；邮件 HTML 复杂且不可信，成本高。
5. **富文本写信**：没有 TipTap/ProseMirror 等成熟编辑器；自研 WYSIWYG 成本高。
6. **构建/CI**：有开发者实测仅依赖 gpui 即解析 704 个 crate、两核机器类型检查 6 分 38 秒、调试产物 2 GB；Windows release 需要 MSVC + Windows SDK + `fxc.exe`。
7. **异步模型**：GPUI executor 不是 Tokio；需另起 Tokio runtime 处理 IMAP/TLS；task 默认 cancel-on-drop，长期同步循环需 `detach()`。
8. **生态/无障碍/跨平台**：Rust + GPUI 开发者较少、文档/示例较少；AccessKit 较新；Linux Wayland/WebView 仍有缺口。

**结论**：GPUI 的整体风险约 **7/10**（Tauri 约 4/10；纯手写 GPUI 8–9/10；GPUI + GPUI Kit + 砍功能 5–6/10）。WaftMail 证明“能做”，但功能范围有限；对“功能齐全 + 中文体验 + 6–9 个月交付”的 Dunlin v1，风险偏高。

## 决策

**Dunlin Mail v1 采用 Tauri 2 + Rust + React 19 + TypeScript + shadcn/ui，不采用 GPUI。**

- UI：Tauri 2 + React 19 + TypeScript + Vite + Tailwind CSS 4 + shadcn/ui + Lucide/cmdk/sonner
- 核心：Rust（tokio）+ `async-imap` / `lettre` / `mail-parser` / `ammonia` / SQLCipher / FTS5
- 核心与 UI 解耦：未来若做 “Dunlin Native” 实验（GPUI 或其他），可替换 UI 层而不动同步/MCP/CLI

## 后果

**正面**
- 复用 WebView2 的文本输入、IME、HTML/CSS 渲染、无障碍树，UI 交付速度最快
- shadcn/ui 组件与设计体系成熟，契合“极简、舒适配色”的产品定位
- 与参考项目 OpenWren 同栈，架构与性能经验可直接借鉴

**负面 / 需接受**
- WebView2 内存开销（OpenWren 空闲约 288 MB）；通过生命周期管理、懒加载、单 WebView 优化
- 需要维护 Rust↔JS 的 IPC 纪律：批量事件、Channel、避免大对象序列化
- 不同平台 WebView 引擎存在差异（后续 macOS/Linux 需适配）

**后续**
- v1 不重新讨论 GPUI；如未来用户明确要求或性能目标无法由 Tauri 满足，再以实验分支评估
- 若复用 OpenWren 代码，保留 Apache-2.0 版权/NOTICE，不使用其名称/Logo
