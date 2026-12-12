# 013 · 每日新闻早报 + 晚报

[返回调研总览](README.md) · [morning-evening-news/xianxixun](https://github.com/morning-evening-news/xianxixun) · **Stars 0** · 2026-12-12 · 综合简报

这个样本规模小，但能直接回答朝夕的导航问题。读者想找下午更新时，时段本身就可以成为链接。

## 从选材到回访

- **输入与筛选**　项目说明描述了自动抓取与早晚更新计划。默认分支 gh-pages 中核查到的是静态成品，采集实现和持续运行情况未核实。
- **成稿与阅读**　早报样页展示日期、时段、新闻标题、摘要与来源名。页面明确标出当前版次，回访读者能辨认自己打开的内容。
- **发布与回访**　历史页列出 4 月 2 日晚报和 4 月 3 日早报，分别指向带 evening 和 morning 的文件。两个样例只能证明链接结构，不能据此判断每天是否按时出两版。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都把一天拆为两个阅读时段，也保留日期归档。 |
| 关键差别 | 样本的时段链接落到独立 HTML。朝夕同一日期只维护一份 JSON 和一个日页，上午与下午各有现成的区块锚点。 |
| 对照 [TrendRadar](002-trendradar.md) | TrendRadar 根据此前采集结果筛出新增条目。早晚报只需知道目标时段就能导航，实施成本更低。 |

## 朝夕可以验证什么

对有两版的日期显示“上午 14 则 / 下午 12 则”一类链接。只发下午的 10 月 30 日应只出现下午入口。对 12 月 11 日的下午链接执行刷新和分享测试，确保仍落到同一日页的对应区块。

## 核查依据

[每日新闻早报 + 晚报 项目说明](https://github.com/morning-evening-news/xianxixun/blob/3f4130c10f7b87da1b5951522a8d118154931f71/README.md) · [历史页](https://github.com/morning-evening-news/xianxixun/blob/3f4130c10f7b87da1b5951522a8d118154931f71/history.html) · [早报样刊](https://github.com/morning-evening-news/xianxixun/blob/3f4130c10f7b87da1b5951522a8d118154931f71/archives/2026-04-03_morning.html) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayFeed.astro) · [当前 Stars 接口](https://api.github.com/repos/morning-evening-news/xianxixun)
