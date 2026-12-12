# 010 · AI News Brief

[返回调研总览](README.md) · [frankzch/ai-news-brief](https://github.com/frankzch/ai-news-brief) · **Stars 55** · 2026-12-12 · 生产工具

AI News Brief 将重复检查放在入库前。它是可供站点使用的后台引擎，适合研究稿件怎样进入候选集。

## 从选材到回访

- **输入与筛选**　输入包含订阅源、社区讨论、视频和开源动态。公开项目说明区分了线上信源目录与安装后的空数据表，部署者需要配置自己的来源。
- **成稿与阅读**　按材料类型生成中英摘要、标签和重要性分数。先检查链接，再用文本指纹和向量相似度识别高度相似的内容。
- **发布与回访**　处理结果写入 PostgreSQL 供后续使用。站点和技能是消费这些数据的入口，不能把线上站点功能都计入这个引擎。

## 与朝夕和同类产品对照

| 角度 | 结论 |
| --- | --- |
| 共同点 | 都需要保留来源，并让同一材料能以中文和英文呈现。 |
| 关键差别 | 朝夕校验同一天的稿件 ID，但不同 ID 仍可能谈同一事实。语义相近也可能代表同一事件的不同进展。 |
| 对照 [AIHOT](005-aihot.md) | AIHOT 还会把保留下来的稿件组织成读者看得见的事件页。这里主要解决采集和存储阶段的重复。 |

## 朝夕可以验证什么

先在同一天的上午和下午之间做来源 URL 交集检查。把命中的稿件发给编辑并排判断，区分重复报道与持续更新的直播页。记录提示命中率和误判案例，再决定是否需要语义模型。

## 核查依据

[AI News Brief 项目说明](https://github.com/frankzch/ai-news-brief/blob/3b3e182384b27461ebed8512c9e506c7a2fbb002/README.md) · [采集与判重流程](https://github.com/frankzch/ai-news-brief/blob/3b3e182384b27461ebed8512c9e506c7a2fbb002/src/pipeline_runner.py) · [朝夕相关实现](https://github.com/naijoug/news/blob/8e7db452ed43964f53af2f7261670f38ac0c1f21/scripts/validate-content.mjs) · [当前 Stars 接口](https://api.github.com/repos/frankzch/ai-news-brief)
