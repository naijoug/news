# 003 · NewsNow

[返回调研总览](README.md) · [newsnext/newsnow](https://github.com/newsnext/newsnow) · **Stars 22,722** · 2026-12-12 · 聚合监测

NewsNow 把每个来源的更新时间放在读者面前。对朝夕最有用的是把“今天是否已经更新”变成可以直接观察的状态。

## 从选材到回访

- **输入与筛选**　来源配置与抓取逻辑分开，抓取间隔可以随源更新频率调整。用户可以按来源查看不同平台的内容。
- **成稿与阅读**　卡片根据来源类型展示排名或时间线，卡头显示相对更新时间，并有刷新入口。时间线还可显示单条消息的时间。
- **发布与回访**　网页是主要入口。缓存与 GitHub OAuth 数据同步可选，基础部署不要求登录。仓库已使用 newsnext/newsnow 这一名称。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都把分散的信息放到一个页面，并让读者继续查看感兴趣的条目。 |
| 关键差别 | NewsNow 的来源卡片可以独立刷新。朝夕的日期页随整站构建发布，同一篇稿还可以列出多条来源，来源抓取时间与稿件发布时间含义不同。 |
| 对照 [DailyBrief](009-dailybrief.md) | DailyBrief 用最新整期报告作为首页。NewsNow 的更新单位更小，读者能发现哪些来源刚刚有动静。 |

## 朝夕可以验证什么

给最新一期标明“已发上午版”或“已增下午版”。只有下午稿时显示“下午版”。如需精确时间，应另取真实发布记录，避免把 [订阅使用的约定时刻](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/scripts/feed.mjs) 误当更新时间。

## 核查依据

[NewsNow 项目说明](https://github.com/newsnext/newsnow/blob/a9e1fc04febbf0c5c6388a43e37156478d0c2f0b/README.md) · [来源卡片实现](https://github.com/newsnext/newsnow/blob/a9e1fc04febbf0c5c6388a43e37156478d0c2f0b/src/components/column/card.tsx) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayIndex.astro) · [当前 Stars 接口](https://api.github.com/repos/newsnext/newsnow)
