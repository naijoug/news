# 008 · AI Daily Digest

[返回调研总览](README.md) · [vigorX777/ai-daily-digest](https://github.com/vigorX777/ai-daily-digest) · **Stars 1,659** · 2026-12-12 · 生产工具

AI Daily Digest 展示了如何给赶时间的人安排阅读顺序。读者先看今日趋势，再决定是否深入前三篇或按分类继续查阅。

## 从选材到回访

- **输入与筛选**　从技术博客 RSS 和 Atom 收集文章，限制时间范围，按相关性、质量和时效性评分，选择指定数量的文章。
- **成稿与阅读**　输出的 Markdown 包括看点、重点推荐、统计图和分类列表。重点文章把摘要和推荐理由分开写，能保留原文标题与链接。
- **发布与回访**　命令行或交互式技能产出文件，可人工再编辑。这里比较的是文稿生成环节，RSS 在该流程中承担输入角色。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 朝夕也有针对单条稿件的选题角度，读者可以从选题链接回到具体稿件。 |
| 关键差别 | 朝夕的 Picks 组件排在整期正文之后。AI Daily Digest 在分类长列表之前安排重点阅读，首页就能给出阅读顺序。 |
| 对照 [科技爱好者周刊](001-weekly.md) | 周刊用一篇主文提出总问题。AI Daily Digest 给每篇重点文章单独写推荐理由，适合互相独立的主题。 |

## 朝夕可以验证什么

先从已有选题中挑一条适合公开阅读的理由，放到当日导语下试读。编辑给自己的写作任务需要改成面向读者的句子。与正文末尾保留全部选题的版本对照，检查能否更快选出第一篇。

## 核查依据

[AI Daily Digest 项目说明](https://github.com/vigorX777/ai-daily-digest/blob/1f484a3f2f101cb0f1a94a35b1a1befe0f672b82/README.md) · [选稿与排版脚本](https://github.com/vigorX777/ai-daily-digest/blob/1f484a3f2f101cb0f1a94a35b1a1befe0f672b82/scripts/digest.ts) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayDocument.astro) · [当前 Stars 接口](https://api.github.com/repos/vigorX777/ai-daily-digest)
