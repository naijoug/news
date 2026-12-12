# 009 · DailyBrief

[返回调研总览](README.md) · [leiting-eric/DailyBrief](https://github.com/leiting-eric/DailyBrief) · **Stars 395** · 2026-12-12 · 综合简报

DailyBrief 适合打开首页就读今天整份报告的人。它把当前报告和查找过去报告拆成两个入口。

## 从选材到回访

- **输入与筛选**　公开 RSS 和 JSON 来源覆盖技术、社区、财经和时事。报告语言设置会改变可用来源、提示词和界面文字。
- **成稿与阅读**　新闻摘要与行情等专题模块组合成单文件 HTML。页面样式和脚本内联，一期可以独立携带。
- **发布与回访**　构建脚本从日期目录选择最新报告写入 index.html，另生成 archive.html。既支持 Actions 加 Pages，也能本地或自托管生成。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都可以用 GitHub Pages 分发静态日刊，并按日期保留往期。 |
| 关键差别 | 朝夕首页是多日预览，读者先选日期。切换朝夕界面语言仍在阅读同一批稿件，而 DailyBrief 可以在报告生成前改变选源。 |
| 对照 [每日新闻早报 + 晚报](013-xianxixun.md) | 早晚报把时段作为历史入口。DailyBrief 强调最新完整报告，适合一天只打开一次的读者。 |

## 朝夕可以验证什么

保留多日索引，在最新日期处增加“读完整一期”，在有下午稿时并列“只看下午”。分别从首页完成“读今天”和“找三天前”的任务，确保往期仍可直接进入。

## 核查依据

[DailyBrief 项目说明](https://github.com/leiting-eric/DailyBrief/blob/7a6fb1bcfda2ef891a22682e460383059803e820/README.md) · [静态站生成脚本](https://github.com/leiting-eric/DailyBrief/blob/7a6fb1bcfda2ef891a22682e460383059803e820/scripts/build-site.mjs) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/pages/index.astro) · [当前 Stars 接口](https://api.github.com/repos/leiting-eric/DailyBrief)
