# 朝夕

每天一刊的新闻简报，中英都能读，发布在 GitHub Pages 上。栏目固定为四块：**科技**、**国际**、**商业**、**中国**。上午和下午写在**同一个** JSON 文件里。

Zhaoxi is a static daily digest. Each calendar day is **one JSON file**. Morning stories go in `am`. Afternoon stories, when they exist, go in `pm` on that same file. Pushing the file to `main` validates it and deploys the site. Nobody needs a local build to publish.

**Site:** https://naijoug.github.io/news/

The production origin is set in `astro.config.mjs` (`site` and the default base `/news`). A custom domain would need that `site` value updated.

## One-time setup

The deploy workflow is `.github/workflows/pages.yml`. It uses the official Pages actions (`configure-pages`, `upload-pages-artifact`, `deploy-pages`) and needs no secrets.

Before the first deploy, in the repository on GitHub:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. If Actions are turned off: **Settings → Actions → General → Actions permissions**, allow actions.

If the first run of “Deploy GitHub Pages” fails because Pages was not switched yet, re-run that workflow after step 1. A failed build does not replace the last successful deployment.

Pull requests run `.github/workflows/ci.yml` (test + build only). They are not deployed. A push to `main` is what publishes, including a file created with the GitHub contents API.

If Pages is already set to GitHub Actions, publishing a new day does not need another setting.

## Why Astro

The site is [Astro](https://astro.build/). It turns a handful of page types — the date index, day archives, story pages, section indexes, weekly reviews, event threads, search, RSS, Atom, sitemap — into static HTML. Search is a small script over a JSON file built with the site. There is no client-side framework. Day files stay plain JSON outside the app, so a writer adds a day by creating one file, or appends the afternoon by editing that file. The build runs only in GitHub Actions.

Latin text uses self-hosted Fira Code. Chinese text uses self-hosted Noto Serif SC, then the system songti stack. There is no separate i18n framework: the page renders both languages, and a small script plus CSS chooses which one is visible.

## Reading the site

The UI language (中文 / EN, the `EN` button in the header) chooses the story text you see first.

- UI language is stored in `localStorage` as `ui-lang` (`zh` or `en`). Default is Chinese.
- Chinese UI shows the Chinese text first. English UI shows the English text first. If that language is missing, the original is shown.
- If both languages exist, the same line icon sits under the text and opens the other version. The block is marked 译文 / Translation or 原文 / Original. Clicking the icon again closes it.
- If a story has only one language, the icon is omitted.

## Authoring spec（写作规范）

The JSON Schema `schemas/edition.schema.json` is normative. `schemas/edition.example.json` is a valid template. CI rejects a push when a file does not match this spec; the log names the file and the JSON pointer.

### Path

```
content/YYYY/MM/YYYY-MM-DD.json
```

Examples:

```
content/2026/10/2026-10-27.json
content/2026/09/2026-09-01.json    月份必须是两位
```

Rules:

- One file per calendar day. Do not create `YYYY-MM-DD-morning.json`, `YYYY-MM-DD-evening.json`, or any second file for the same date.
- `YYYY-MM-DD` in the filename, the directory, and the `date` field are the same real calendar date.
- The directory is `YYYY/MM` with a zero-padded month (`09`, not `9`).
- UTF-8 JSON, no BOM. Two-space indentation is recommended. Minified JSON is accepted.
- Besides day files, `content/` may hold `threads.json` and `content/weekly/YYYY-Www.json`. Do not put anything else there.

Creating or updating that file on branch `main` is enough. The GitHub contents API path is that exact path (slashes included). No local `npm run build` is required.

From a file in `content/YYYY/MM/`, the schema pointer is `../../../schemas/edition.schema.json`.

### Document

```json
{
  "$schema": "../../../schemas/edition.schema.json",
  "date": "2026-10-27",
  "lead": {
    "zh": "可选。没有导语就不要写 lead。",
    "en": "Optional. Omit lead when there is no introduction."
  },
  "am": {
    "tech": [
      {
        "id": "model-eval",
        "originalLang": "en",
        "title": { "zh": "中文标题", "en": "English title" },
        "summary": {
          "zh": "一两句中文摘要，说明发生了什么。",
          "en": "One or two English sentences on what happened."
        },
        "body": {
          "en": "Optional Markdown. Paragraphs, lists, and https links.\n\n- A point.\n- The [source](https://example.com/story)."
        },
        "sources": [
          { "name": "Example Desk", "url": "https://example.com/story", "lang": "en" }
        ]
      }
    ],
    "world": [],
    "business": [],
    "china": []
  }
}
```

| Field | Required | Rule |
| --- | --- | --- |
| `date` | yes | `YYYY-MM-DD`, a real calendar date, identical to the path |
| `am` | yes | Morning block. Required keys: `tech`, `world`, `business`, `china`. Optional `picks` |
| `pm` | no | Afternoon block, same shape as `am`. Omit the key until afternoon stories exist |
| `lead` | no | `{ "zh"?, "en"? }`, each 1–200 characters. Omit the key when unused |
| `sample` | no | `true` only for placeholders. Omit or `false` for a real day |
| `$schema` | no | Editor hint. Ignored by the site |

Do not use `edition`, `sections`, `morning`, or `evening`. Those were the old two-file model.

Section keys:

| Key | 栏目 | English |
| --- | --- | --- |
| `tech` | 科技 | Tech |
| `world` | 国际 | World |
| `business` | 商业 | Business |
| `china` | 中国 | China |

All four keys are required inside `am`, and inside `pm` when `pm` is present. Use `[]` when that section has no stories. The file needs at least one story in total. `pm`, if present, needs at least one story of its own. At most 8 stories per section. The site prints morning, then afternoon, and sections in the order above. `picks`, when present, is printed after both blocks.

### Adding the afternoon later

Ship the morning alone: write `am` and omit `pm`.

When afternoon stories are ready, edit **this same file**. Add a `pm` object with all four section keys and the new stories. Do not create another file. Do not rename existing `id`s — they are the story URLs.

An agent appending the afternoon should:

1. Open `content/YYYY/MM/YYYY-MM-DD.json` for that calendar day.
2. If the file does not exist, create it with `date`, `am`, and the four section keys.
3. If it exists, leave `am` and every existing story `id` untouched.
4. Set `pm` to `{ "tech": [], "world": [], "business": [], "china": [] }` and put the afternoon stories in the right arrays.
5. Keep every story `id` unique inside the file.

### Story fields

| Field | Rule |
| --- | --- |
| `id` | 2–60 characters. Lowercase letters, digits, and hyphens (`model-eval`). Unique in the day. Stable URL slug |
| `originalLang` | `zh` or `en`. The language the story was written in. Required |
| `title` | `{ "zh"?, "en"? }`. The original language is required. 2–100 characters |
| `summary` | Same languages as `title`, 8–280 characters. A translation must include both title and summary |
| `body` | Optional. Same shape, up to 6000 characters per language. Markdown, not raw HTML |
| `sources` | 1–5 items |
| `thread` | Optional. A slug from `content/threads.json`. Omit the key when the story is not on an event thread |

`body` may be omitted for a short item. The detail page then shows the summary and the sources. A language used in `body` must also have `title` and `summary` in that language.

Markdown allowed in `body`: paragraphs (blank line), `- ` lists, `**bold**`, `*emphasis*`, and `[label](https://...)`. Anything else is shown as text. Raw HTML is escaped.

Each source:

| Field | Rule |
| --- | --- |
| `name` | 1–80 characters, the publication or page name |
| `url` | `https://` URL with a host name, max 2000 characters |
| `lang` | Optional `zh` or `en`, the language of that source page |

No other story fields. Section labels such as `"科技"` are not keys.

### Event threads（事件线）

`content/threads.json` is the registry. Each entry has a `slug` and a `title` with both `zh` and `en` (1–40 characters). The slug is 2–40 characters: lowercase letters, digits, and hyphens. It is the thread URL.

```json
{
  "threads": [
    {
      "slug": "hormuz",
      "title": { "zh": "美伊与霍尔木兹", "en": "Iran and Hormuz" }
    }
  ]
}
```

On a story, set `"thread": "hormuz"` only when that story is clearly the same ongoing event. The slug must exist in the registry. A story with no thread omits the key. The site links the title from the story, and lists every tagged story on `/threads/hormuz/` from earliest to latest.

### Following a thread

Choose Follow on the thread index or detail page to add a thread to the homepage. The browser remembers which published stories belonged to the thread when you followed it. New stories are those added since then and not yet opened in this browser. The key is the date and story ID, so a title edit does not create an alert. Dismiss updates resets the baseline without changing saved stories or reading history. Unfollowing removes that thread’s snapshot. No account, background notifications or cross-device sync are involved.

Each thread with non-sample stories also has two RSS feeds. Use `/threads/<slug>/rss.xml` for Chinese and `/threads/<slug>/rss-en.xml` for English. These work without browser storage. The collector manifest lists their URLs under `threadFeeds`. See the [implementation notes](docs/plans/2026-12-12-thread-following.md).

### Topic picks（选题）

Optional, on `am` or `pm`, not on the story. Use it for a content-creation angle. Omit the key when the block has none. Do not send `"picks": []`.

```json
"picks": [
  {
    "storyId": "model-eval",
    "angle": {
      "zh": "可以顺着写的一个角度。",
      "en": "One angle worth developing."
    }
  }
]
```

`storyId` is a story `id` in **that same** `am` or `pm` block. `angle` is `{ "zh"?, "en"? }`, at least one language, 2–200 characters each. One story may be picked once per block. At most 8 picks. The day page shows up to two highlights before the full edition, preferring one per part. Expand Editorial angles to read every pick and its rationale.

`schemas/edition.example.json` shows `thread` and `picks` so the shape is visible. Replace `sample-thread` with a real slug, or delete `thread`. Delete `picks` when there is no angle.

### Weekly review（周览）

Each ISO week (Monday–Sunday) that has a day file gets `/weeks/YYYY-Www/`. With no curated file, the page lists that week's headlines grouped by section.

The weekly index displays the editor’s introduction when available. Each week also links to threads covered on at least two distinct publication dates during that week. Expand a thread to see its stories in chronological order. The full thread opens at the latest date covered in that week. Sample days do not count toward this list.

To curate a week, add `content/weekly/YYYY-Www.json`:

```json
{
  "week": "2026-W49",
  "lead": {
    "zh": "这一周可以怎么读。",
    "en": "How to read this week."
  },
  "picks": [
    { "date": "2026-12-02", "id": "model-eval" }
  ]
}
```

| Field | Rule |
| --- | --- |
| `week` | Required. `YYYY-Www`, a real ISO week, identical to the filename |
| `lead` | Optional. Same shape as a day's `lead`: `{ "zh"?, "en"? }`, 1–200 characters. Omit when unused |
| `picks` | Required, 1–16 items, in reading order. `date` is a day in that week; `id` is a story in that day's file |

Story `id`s repeat across days, so a weekly pick always names the date. If the file is absent, the page falls back to the section list. The index is `/weeks/`, linked in the nav as 周览.

### Search

`/search/` filters by section (科技 / 国际 / 商业 / 中国, following the UI language) and searches titles and summaries in both languages. The build writes `search-index.json`. The page reads that file in the browser. There is no external search service.

### Sample days

`"sample": true` still builds and is labeled 示例 / Sample. Sample days are left out of the RSS feed and the sitemap, and their pages are `noindex`. Only an explicit sample flag marks a placeholder, regardless of its month. Do not set `sample` on a real day. While every day is a sample, `robots.txt` disallows crawlers.

The homepage lists dates, newest first. Each date links to its populated morning and afternoon sections. When both have stories, the eight-title preview reserves up to two slots for afternoon stories, preferring underrepresented sections. The day page keeps the full morning and afternoon order.

## Reading and collecting

On a bilingual story, use Compare languages on wide screens or expand the other version on a phone. Saved and read stories are stored in the current browser under a key containing the story date and ID. Find both lists under Search.

[Grok Bot instructions](docs/research/group-daily.md) and the [implementation plan](docs/plans/2026-12-12-grok-news-v1.md) describe the collection workflow. The public [v1 manifest](https://naijoug.github.io/news/grok/v1/manifest.json) links to instructions, recent news, a dated archive, registered threads and the edition schema. These are static snapshots of non-sample days. Collectors supply candidates only.

Editors can run `node scripts/grok-draft.mjs /path/to/batch.json` on an up-to-date checkout. The command prints a proposed edition and a separate report without changing any files. Check flagged links, independent evidence, translations and the latest repository version before accepting a draft. Keep the report outside `content/`.

### Seven-day editorial review

Run `npm run --silent review:week` to print the [editorial review](docs/plans/2026-12-12-weekly-review.md) as Markdown. The default window ends on the latest non-sample day. For a fixed window use either form below.

```sh
npm run --silent review:week -- 2026-12-12
npm run --silent review:week -- 2026-W49 --json
```

The first command covers December 6–12 inclusive. The second covers the ISO week from November 30 through December 6. Both compare against the previous seven calendar days. Missing days remain visible. The report samples a lead, one afternoon story with a prior story on the same thread, and one single-link story per day when available. Prior coverage can come from the same morning or the six preceding days. A shared thread only suggests what to compare. Editors still verify the facts and check collection logs. Output goes to standard output and stays out of the published site.

### What CI checks

`npm test` and the build both run `scripts/validate-content.mjs`. A bad file fails the job before deploy. The log looks like:

```
Edition content is invalid.

content/2026/10/2026-10-27.json
  - /am has unknown field "科技与AI" — use the key "tech"
  - filename date is 2026-10-27 but "date" is "2026-10-28"

See README.md (“Authoring spec”) and schemas/edition.schema.json.
```

## Routes

| Page | URL |
| --- | --- |
| Date index | https://naijoug.github.io/news/ |
| One day | https://naijoug.github.io/news/days/2026-10-27/ |
| One story | https://naijoug.github.io/news/stories/2026-10-27/model-eval/ |
| Archive | https://naijoug.github.io/news/archive/ |
| 科技 | https://naijoug.github.io/news/sections/tech/ |
| 国际 | https://naijoug.github.io/news/sections/world/ |
| 商业 | https://naijoug.github.io/news/sections/business/ |
| 中国 | https://naijoug.github.io/news/sections/china/ |
| 周览 | https://naijoug.github.io/news/weeks/ |
| 一周 | https://naijoug.github.io/news/weeks/2026-W49/ |
| 事件线 | https://naijoug.github.io/news/threads/ |
| 一条事件线 | https://naijoug.github.io/news/threads/hormuz/ |
| 检索 | https://naijoug.github.io/news/search/ |
| RSS | https://naijoug.github.io/news/rss.xml |
| English RSS | https://naijoug.github.io/news/rss-en.xml |
| Collector manifest | https://naijoug.github.io/news/grok/v1/manifest.json |
| Atom | https://naijoug.github.io/news/atom.xml |

Site-wide RSS and Atom list every non-sample story. There is no item cap. `pubDate` is a nominal time: 08:00 Asia/Shanghai for `am`, 16:00 for `pm`. The default feeds prefer Chinese. English RSS prefers English and falls back to the original language. The header 订阅 link points at the RSS feed, Atom sits beside it, and both are `link rel="alternate"` in `<head>`.

## Local preview

Writers do not need this. To preview:

```bash
npm install
npm test
npm run dev
```

Open http://localhost:4321/news/ . The dev server defaults the base path to `/news/`, matching GitHub Pages for this repository. `npm run build` validates, typechecks, builds `dist/`, and smoke-tests it.

Node.js 22.23.4 or newer. CI installs 22.23.4, which is the minimum Astro accepts.
