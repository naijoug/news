# 朝夕项目审阅与首页回放

[返回 GitHub 同类产品调研](README.md) · 2026-12-12

**朝夕最有辨识度的体验，是在同一日期里读到上午和下午的变化，在同一条新闻里切换语言、查看出处。** 现有日页能做到这些，首页预览却经常只露出上午稿。优先解决从首页进入下午版的问题，可以直接利用已有数据和页面。

## 审阅边界

| 版本 | 日刊与稿件 | 已核对的功能 |
| --- | --- | --- |
| [本地 main · d923e82](https://github.com/naijoug/news/tree/d923e82d68055ee2055424b3023a374403965450) | 35 期，359 则 | 日期索引、上下午合刊、科技／国际／商业／中国四栏、双语折叠、来源、独立稿页、归档、RSS |
| [GitHub main · 8e7db45](https://github.com/naijoug/news/tree/8e7db452ed43964f53af2f7261670f38ac0c1f21) | 72 期，1,070 则 | 另有双语检索、事件线、选题、周览和 Atom。下文及各产品对照均使用此版本 |

本地缓存的 `origin/main` 是 `5a1c943`，比本地分支多 61 个提交。核查 [从缓存到 GitHub 主分支的差异](https://github.com/naijoug/news/compare/5a1c943...8e7db45) 后，确认再往后的 6 个提交只涉及 12 月 9 至 12 日的四份日刊。统计把这四份内容纳入，未切换分支或改动工作区代码。下文指仓库所含能力，未核验线上部署版本。

## 从稿件到读者

| 环节 | 仓库里能确认什么 | 意义 |
| --- | --- | --- |
| 写入与发布 | [日刊结构](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/schemas/edition.schema.json)按日保存，上午必有栏目结构，下午可追加。[校验脚本](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/scripts/validate-content.mjs)检查稿件 ID 等约束，[Pages 工作流](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/.github/workflows/pages.yml)负责构建发布。 | 能追溯刊期与稿件。仅凭成稿无法判断编辑是否在仓库外使用自动采集或翻译工具。 |
| 双语与来源 | [译文组件](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/VersionFold.astro)检查中英文标题和摘要，[来源组件](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/Sources.astro)展示链接与可选语言。 | 1,070 则标题和摘要均有中英文，768 则原始语言为英语，302 则为中文。710 则有至少两条来源。字段齐备不代表译文准确或来源独立。 |
| 按日阅读 | [日页](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayDocument.astro)先展示导语和新闻，再展示选题。[分时列表](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayFeed.astro)为非空时段生成 `#am` 和 `#pm`。 | 29 期只有上午稿，41 期两个时段均有稿，2 期只有下午稿。入口应按实际稿件数显示，不能只判断 `am` 键是否存在。 |
| 查找与回顾 | [检索页](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/pages/search.astro)搜索两种语言的标题和摘要，并按栏目筛选。[目录逻辑](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/lib/catalog.ts)生成事件线和周览。[第 49 周](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/content/weekly/2026-W49.json)有导语和五条精选。 | 已有 157 则挂在三条事件线上，分别是美伊与霍尔木兹 76 则、英伟达与芯片 50 则、俄乌谈判 31 则。对长线读者，直接跳到最新进展会比重复滚动方便。 |
| 站外订阅 | [订阅条目](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/lib/feed-items.ts)同日先列下午稿，[输出脚本](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/scripts/feed.mjs)优先中文，按时段设置约定时间。 | 首页预览与订阅的排序不同。英文读者在网页内能读同一稿件，订阅端优先收到中文。约定时间不宜用作实际更新时间。 |

## 首页为什么容易漏掉下午稿

[稿件装配](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/lib/editions.ts)按上午、下午的顺序拼接，每个时段再按[四栏顺序](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/schemas/sections.json)拼接。[日期索引](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/components/DayIndex.astro)给每期取前 8 则，剩余只显示总数。41 期双时段日刊中，36 期上午就有至少 8 则，首页没有一个下午标题。**下午稿仍在日页，受影响的是首页预览。**

以 [12 月 11 日](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/content/2026/12/2026-12-11.json) 为例，上午 14 则，下午 12 则。当前预览是上午科技 3 则、国际 4 则、商业 1 则，余下 18 则合并计数。可以先加“上午 14 则”和“下午 12 则”直达链接，再考虑如何分配标题位置。

### 用 72 期旧稿回放四种规则

| 每期最多 8 条 | 上午标题总数 | 下午标题总数 | 有下午标题的期数 / 有下午稿的期数 | 四栏都出现的期数 / 全部期数 |
| --- | ---: | ---: | ---: | ---: |
| 现行顺序 | 539 | 32 | 7 / 43 | 40 / 72 |
| 预留 2 位，按原顺序取下午稿 | 466 | 105 | 43 / 43 | 26 / 72 |
| 预留 1 位，优先补较少露出的栏 | 503 | 68 | 43 / 43 | 61 / 72 |
| 预留 2 位，优先补较少露出的栏 | 466 | 105 | 43 / 43 | 64 / 72 |

**建议试验最后一行。** 与现行顺序相比，合计 571 个标题位中有 73 个从上午转到下午。若尽量保留上午稿更重要，预留 1 位也能覆盖所有有下午稿的日期。简单取下午前两条容易重复展示排序靠前的科技栏目。

12 月 11 日按最后一行计算，先取上午科技 3 则、国际 3 则。再从下午取尚未出现的商业和中国各 1 则。整期顺序、稿件地址与订阅保持不变。

### 复算口径

1. 在 `8e7db45` 下枚举 `content/YYYY/MM/YYYY-MM-DD.json`，排除 `sample: true`。只计四栏数组中的稿件，选题引用和周览引用不重复计数。内容日期覆盖 2026-10-01 至 2026-12-12，按实际文件数计，不补缺日。
2. 上午和下午分别按科技、国际、商业、中国展开，栏内沿用原顺序。设预留数为 `k`，先取上午前 `8 - min(k, 下午稿数)` 条。剩余位置由下午稿补足，最多八条，上午稿少时可多取下午稿。
3. 现行顺序取 `k = 0`。按原顺序时依次取下午稿。优先补栏时，每次从仍有下午候选的栏目中选取预览计数最少的一栏，同数按四栏顺序决定，取该栏下一条，然后重新计数。
4. 每期各计算一次是否含下午标题、是否四栏齐全。统计单位是可见标题和期数，无法据此推断点击率、阅读完成率或稿件重要性。这里只做离线回放。

## 建议验证顺序

| 顺序 | 动作 | 验收方式 |
| --- | --- | --- |
| 1 | 参考[早晚报](013-xianxixun.md)增加时段直达。 | 12 月 11 日两个入口均可定位，10 月 30 日只有下午入口，12 月 12 日快照只有上午入口。 |
| 2 | 借鉴 [Horizon](004-horizon.md) 的分类限额，试验上表的两种补栏方案。 | 预览无重复、最多 8 条，上午独刊保持原样。有下午稿就能看到下午标题。抽查重大事件是否被挤出。 |
| 3 | 参考 [AIHOT](005-aihot.md) 与 [DailyPulse](011-dailypulse.md)，从[事件线](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/src/pages/threads/%5Bslug%5D.astro)直达最近一次报道。 | 在最长的 76 则事件线中，能一步到达最近一天，仍可从头按时间阅读。 |
| 4 | 参考[世界脉搏](012-global-news-digest.md)试验双语对照。 | 宽屏能同时核对两版数字和引用，窄屏保留折叠。单语样例不会出现空白译文。 |

## 文档与实现的差异

- 本地 [README 的 Sample days](../../README.md#sample-days) 将 2026 年 10 月文件称为示例。[加载逻辑](../../src/lib/editions.ts)只认 `sample === true`。[该月 31 份文件](../../content/2026/10/)均未被标为示例，按实际标记纳入统计。
- 本地 [README 的 Routes](../../README.md#routes) 将根路径写作 Latest day。[首页](../../src/pages/index.astro)传入全部日期，[日期索引](../../src/components/DayIndex.astro)逐日列出预览。研究按日期索引评估，单日阅读单独计算。以上两处只在研究中标注，未修改原文。
