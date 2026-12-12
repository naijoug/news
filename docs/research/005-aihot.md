# 005 · AIHOT

[返回调研总览](README.md) · [KKKKhazix/AIHOT](https://github.com/KKKKhazix/AIHOT) · **Stars 12,093** · 2026-12-12 · 垂直日报

同一件事有十篇报道，和这件事发生了十次变化，读者需要的展示方式不同。AIHOT 分别处理报道、事实和后续进展。

## 从选材到回访

- **输入与筛选**　先预筛、独立评分，再把多家媒体报道的同一次发生归到一起。热度按独立来源计算，同一家重复发布的影响受到限制。
- **成稿与阅读**　事件页保留进展与报道，能切换时间方向。日报把同一事件集中展示，近期已报事件需要有足够的新信息才进入正文。
- **发布与回访**　日报按规则编排。周报和月报再跨日合并同一事件，提供多种 RSS 入口。仓库说明列出的线上专属模块未纳入比较。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都能从单条新闻回到长期事件，也能把日刊中的内容组织成周览。 |
| 关键差别 | 朝夕的 thread 是预先登记的事件线，可跨很多天，线内目前按日期展开。它本身没有说明哪两篇描述同一次进展。 |
| 对照 [DailyPulse](011-dailypulse.md) | DailyPulse 关心报道量相对历史是升是降。AIHOT 还要判断新稿是否足以再次进入日报正文。 |

## 朝夕可以验证什么

先在“英伟达与芯片”事件线上选一周，逐条标注“新增事实”“补充来源”“背景解释”。同一事实优先补来源，出现新决定再建新节点。抽查是否有不同日期的独立进展被误合并。

## 核查依据

[AIHOT 项目说明](https://github.com/KKKKhazix/AIHOT/blob/7ea6cb73e4a7b2b0ea092f5a720f3c7dcb9340c9/README.md) · [选稿与编刊规则](https://github.com/KKKKhazix/AIHOT/blob/7ea6cb73e4a7b2b0ea092f5a720f3c7dcb9340c9/docs/selection.md) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/pages/threads/%5Bslug%5D.astro) · [当前 Stars 接口](https://api.github.com/repos/KKKKhazix/AIHOT)
