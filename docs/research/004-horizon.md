# 004 · Horizon

[返回调研总览](README.md) · [Thysrael/Horizon](https://github.com/Thysrael/Horizon) · **Stars 15,887** · 2026-12-12 · 综合简报

Horizon 最值得参考的是把“这类内容该如何写”和“今天能放多少条”分开处理。两者分别影响稿件质量和整期的阅读负担。

## 从选材到回访

- **输入与筛选**　接入 RSS、Hacker News、Reddit 等来源。给来源指定处理规则，也能让模型在候选规则中选择一套，按对应阈值和主题过滤。
- **成稿与阅读**　新闻可补充背景和讨论，技术长文可提炼方案与实践收获。摘要结构和提示词可以调整，整期长度与分类占比另行配置。
- **发布与回访**　中英文简报可输出为 Markdown，经 Pages、邮件或 Webhook 分发。项目声明支持双语产出，本文没有据此推断每条都能在同一页面展开译文。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都能按主题组织简报，支持中英文阅读和静态发布。 |
| 关键差别 | 朝夕每条有固定 ID、原始语言和可展开的另一语言。Horizon 的处理规则可以改变候选稿、阈值和摘要结构，适合私人订阅。 |
| 对照 [DailyBrief](009-dailybrief.md) | DailyBrief 的语言选项还影响数据源。Horizon 更强调为不同类型的材料选择不同的处理方法。 |

## 朝夕可以验证什么

在构建预览时统计首页八条的栏目分布。如果正文有四栏而预览只覆盖两栏，提示编辑复核。先比较栏目覆盖数和下午稿可见性，允许重大事件占较多篇幅。

## 核查依据

[Horizon 项目说明](https://github.com/Thysrael/Horizon/blob/95d29a89cb5b988e5df5e39f5a3321dc57c4d290/README.md) · [栏目处理规则](https://github.com/Thysrael/Horizon/blob/95d29a89cb5b988e5df5e39f5a3321dc57c4d290/docs/profiles.md) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/lib/editions.ts) · [当前 Stars 接口](https://api.github.com/repos/Thysrael/Horizon)
