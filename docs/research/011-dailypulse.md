# 011 · DailyPulse

[返回调研总览](README.md) · [sichaohe/dailypulse](https://github.com/sichaohe/dailypulse) · **Stars 1** · 2026-12-12 · 综合简报

DailyPulse 和朝夕都面向希望集中了解国际消息的双语读者。它最有价值的设计是给今天的事件加上过去几天的参照。

## 从选材到回访

- **输入与筛选**　按国际政治、经济、亚洲等六个领域汇集 RSS，处理重复材料并合成事件。历史记录存在 SQLite，定时任务可恢复此前的状态。
- **成稿与阅读**　英文标题和摘要可翻为中文，中文来源保留原文。事件处理器与近期数据匹配，结合提及次数和来源数给出新出现、升温、降温等提示。
- **发布与回访**　GitHub Actions 生成静态页面和归档。历史数据被下一轮生成继续使用，因此重建时能否恢复历史会影响标签。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都可以在静态网页回看按日整理的国际消息，也支持从另一种语言了解英文新闻。 |
| 关键差别 | 朝夕通过显式 thread 连接多日稿件。DailyPulse 依据历史数据推断热度，来源数量变化也可能改变标签，不能直接等同于事件严重程度。 |
| 对照 [Horizon](004-horizon.md) | Horizon 将更多控制交给读者的来源配置和评分规则。DailyPulse 的历史比对更适合追问“昨天以来有什么变化”。 |

## 朝夕可以验证什么

先对已有事件线显示“上次报道日期”和“本期新增几则”，再链接上次稿件。以有 76 则稿件的美伊与霍尔木兹事件线试验。将计数标为本站报道数量，避免把编辑选稿量误读为外部热度。

## 核查依据

[DailyPulse 项目说明](https://github.com/sichaohe/dailypulse/blob/4a35c26de4f5972acd13e844667b04f53d5f3400/README.md) · [跨日趋势计算](https://github.com/sichaohe/dailypulse/blob/4a35c26de4f5972acd13e844667b04f53d5f3400/src/event_processor.py) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/lib/catalog.ts) · [当前 Stars 接口](https://api.github.com/repos/sichaohe/dailypulse)
