# 012 · 世界脉搏

[返回调研总览](README.md) · [x0130905/global-news-digest](https://github.com/x0130905/global-news-digest) · **Stars 1** · 2026-12-12 · 综合简报

世界脉搏给精读与回访各提供了一项操作。读者可以同时查看两种文字，也可以把要继续追踪的稿件留在当前浏览器。

## 从选材到回访

- **输入与筛选**　聚合过去一天的 GDELT 和 RSS 材料，分类、去重和评分，按轮换专题突出相关稿件。没有 AI 配置时可用规则摘要。
- **成稿与阅读**　英文条目使用双语卡片，桌面左右对照，手机上下排列。译文缺失时有明确提示，读者仍能打开原始链接。
- **发布与回访**　可按时间和关键词查找历史稿件，也提供 PWA 和邮件。重点、跟进、已读三种标签存在浏览器本地，可以筛选和取消。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都支持静态网页、按日回看、中英内容和来源链接。 |
| 关键差别 | 朝夕优先显示当前语言，另一语言折叠。双栏便于核对数字和措辞，但在窄屏上会拉长列表。本地标签也只对当前浏览器有效。 |
| 对照 [AI Safety HOT](007-aisafetyhot.md) | AI Safety HOT 的待译提示可以覆盖整期。世界脉搏把这个状态放在单条卡片，更接近朝夕的单稿数据结构。 |

## 朝夕可以验证什么

仅在宽屏详情页提供“对照阅读”，保留列表的单语默认视图。拿一则中英文都含数字的稿件，检查切换后是否仍能看到原文、译文和来源。若试行跟进标记，用日期加 ID 区分跨日同名稿。

## 核查依据

[世界脉搏 项目说明](https://github.com/x0130905/global-news-digest/blob/ee97d6758bd6c1f8d8f19ee5e6d2e776ca5c5959/README.md) · [双语卡片与标签代码](https://github.com/x0130905/global-news-digest/blob/ee97d6758bd6c1f8d8f19ee5e6d2e776ca5c5959/public/app.js) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/VersionFold.astro) · [当前 Stars 接口](https://api.github.com/repos/x0130905/global-news-digest)
