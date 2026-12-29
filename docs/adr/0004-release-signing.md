# ADR-0004: Windows 代码签名策略（最低成本）

- **状态**：已采纳（2026-12-28）
- **决策者**：项目所有者
- **相关**：[PRD](../PRD.md) §5.8 FR-62 · §12.1

## 背景

- 用户希望 Windows 签名**成本最低，最好免费**。
- GitHub 上的开源项目**并非都签名**：很多项目直接不签；常见免费/低成本路径是 SignPath Foundation（免费 OSS）、Microsoft Store（免费签名但需上架审核）、Certum Open Source（约 €49–69/年），以及付费 OV/EV 证书。
- Azure Trusted Signing（现 Artifact Signing）虽便宜（$9.99/月起），但 Public Trust 目前限美/加/欧/英组织、个人仅美/加；**中国大陆个人/公司通常不可用**。
- 代码签名能显示发布者并防篡改，但 SmartScreen 信誉仍需下载量/时间积累；签名不等于立刻消除所有警告。

## 决策

1. **v0.0.1 / v0.0.2：不签名**。发布包提供 SHA256；内测/技术用户可接受 SmartScreen 提示。
2. **v0.0.3 稳定版起：优先免费/最低成本方案**
   - 首选 **SignPath Foundation**：免费，适用于 OSI 开源项目（无专有组件、活跃维护/已发布、每 release 人工批准）；证书签发给 SignPath Foundation，Windows 显示发布者为 “SignPath Foundation”，不是 Dunlin。
   - 备选 **Certum Open Source Code Signing**：约 €49–69/年（云签名/卡），publisher 带 “Open Source Developer” 前缀。
   - 备选 **Microsoft Store**：免费签名，但需上架审核与商店策略。
3. **不购买 EV**；不使用 Azure Trusted Signing（地区不可用）。
4. 签名范围：exe、安装包（NSIS/MSIX）、更新包 + 时间戳；Tauri updater manifest 必须签名校验。
5. 稳定版前 1–2 个月启动 SignPath Foundation 申请；若不通过，使用 Certum OSS 或 Store。

## 后果

- 早期用户会看到 SmartScreen “未知发布者”，需在下载页说明并给 SHA256。
- SignPath Foundation 的发布者显示为基金会名称，品牌展示弱于自有证书；需在官网/关于页说明。
- 申请需公开仓库、许可证（Apache-2.0）、隐私政策、发布记录、MFA/审批流程；审核周期数周。
- 无需购买硬件 token/EV，成本接近 0（或 €49–69/年）。

## 备选方案

- EV/OV 付费证书：成本高，2024 后 SmartScreen 差异缩小；暂不采用。
- Azure Trusted Signing：地区限制，不适用于当前开发者。
- 自签名证书：免费但不被 Windows 信任，仅用于内部测试，不能解决公开分发提示。
