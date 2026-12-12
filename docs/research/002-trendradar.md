# 002 · TrendRadar

[返回调研总览](README.md) · [sansan0/TrendRadar](https://github.com/sansan0/TrendRadar) · **Stars 64,329** · 2026-12-12 · 聚合监测

同一批素材可以供两种人使用。首次阅读的人需要全天概况，已经读过的人通常只关心新出现的消息。

## 从选材到回访

- **输入与筛选**　聚合多平台热榜和 RSS，可用关注词或 AI 兴趣筛选。调度表分别控制采集、分析和推送。
- **成稿与阅读**　报告可选当日汇总、当前榜单或增量。配置示例允许分析当前榜单，同时仅发送新增匹配项。报告还能展示生成时间和趋势变化。
- **发布与回访**　HTML 供浏览器查看，邮件和消息渠道可接收通知。翻译能按内容区选择，推送时段也可单独配置。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都要在一天中多次更新信息，并保留当天的整体视图。 |
| 关键差别 | 增量取决于系统此前是否见过这条匹配结果。朝夕的下午稿取决于编辑把稿件放在哪一栏，无法据此推断某个读者是否已经看过。 |
| 对照 [NewsNow](003-newsnow.md) | NewsNow 的卡片回答某个来源当前在报什么。TrendRadar 还能判断这轮采集多出了哪些匹配项。 |

## 朝夕可以验证什么

在日期旁显示“下午 12 则”，直接链接到当天已有的 <code>#pm</code> 区块。先用 12 月 11 日回放，从首页点一次就应看到下午第一条。没有阅读记录时避免使用“12 条未读”。

## 核查依据

[TrendRadar 项目说明](https://github.com/sansan0/TrendRadar/blob/c4dd6063814018585399bcbc3d1a3d06c02bc7aa/README.md) · [分时调度配置](https://github.com/sansan0/TrendRadar/blob/c4dd6063814018585399bcbc3d1a3d06c02bc7aa/config/timeline.yaml) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayFeed.astro) · [当前 Stars 接口](https://api.github.com/repos/sansan0/TrendRadar)
