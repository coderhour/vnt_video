# 看 YouTube 也能学（小红书 · Vantee Learn YouTube Learning 模板）

旁白：`studio/src/videos/2026-12-21-youtube-learning-xhs-zh/short/narration.json`；画面：同目录 `Short.tsx`。
1080×1920，42.8 秒，Zephyr 女声（Mainland 普通话 style），字幕用数字。成片 `short.mp4`，封面 `short-cover.jpg`（9:16）/ `cover-3x4.jpg`（3:4，小红书）。

**小红书规则**：不说产品名，不放链接、域名、二维码、下载/搜索引导，不说"私信"。左上角 logo（CN 版不带 ".ai"）和截图里的 "Vantee Village" 页头是仅有的品牌露出。
**口吻**：不编第一人称故事；"我们的办法 / 我们把它做成了"= 创始人口吻（系列 brief 第二轮"方案视频"的做法）。

## 结构
| 场景 | 秒 | 内容 | 画面 |
|---|---|---|---|
| hook | 0–9 | "妈，我在学习呢！" 一看就是一小时，停不下来 | AI 剧照 hook.jpg + 气泡 + 两张便签 |
| rules | 9–14 | 三条规矩：片单先选好 / 每天限时 / 看完要答题 | plan.jpg + 三张卡 |
| lists | 14–24 | 现成学习片单：科学、历史、数学、编程；比如这个片单：每天 20 分钟、看完有小测验 | Vantee Village「Youtube Learning」4 屏快翻 → 模板详情，放大 "20 videos · 20 min/day · any order · quiz" |
| choose | 24–27 | 看哪一个，孩子自己挑 | 片单（全部 "Ready to watch"），点一个 |
| limit | 27–34 | 每天最多 20 分钟，剩多少一目了然；放不下的长视频今天不能开 | "Watch & learn: up to 20 minutes." → "You have 16 minutes left" → 20:35 合集 "Doesn't fit today" |
| quiz | 34–38 | 看完先做小测验，做完才能开下一个 | 测验（Why are earthworms NOT insects?）→ 选对 → CORRECT、下一个 "Ready to watch" |
| end | 38–43 | 孩子看 YouTube，是在学，还是在刷？评论区聊聊 | end.jpg 虚化 + 提问 |

每句话都对应真实画面：模板 "Science in the Garden — SciShow Kids"（20 videos · 20 min/day · any order · quiz · 90% to finish）；
"Doesn't fit today" / "You have N minutes left" / 测验锁定后续视频都是 app 自己渲染的（视频"看完"用 app 自己的 `applyPlayerState(0)`，即 YouTube ended 事件）。

## AI 剧照（`tools/gen_image.py`，9:16，hook.jpg 作为后三张的参考图）
共同部分："Photorealistic, warm natural evening light, cozy North American suburban living room, a Chinese-American family: a mother around 38 with shoulder-length black hair in a soft grey cardigan, and her son around 9 with short black hair in a navy hoodie. Candid documentary photo, shallow depth of field, vertical 9:16, generous empty space in the top third for headline text. No readable text, no logos, no app or website UI legible on any screen."
- hook：男孩趴在沙发上看平板，妈妈端着杯子站在沙发后看墙上的钟，半信半疑。
- plan：母子并排坐在餐桌前，男孩指着平板像在挑选。
- watch：男孩坐直看平板，茶几上一个小计时器，画面偏暗方便叠截图。
- end：男孩把平板转给妈妈看，妈妈凑过来笑。

## 发布
- 标题：**孩子说看YouTube是在学习😅**（≤20 字）
- 正文 + 标签：`meta.json` 的 `short.description`（无链接、无产品名）
- 封面：`cover-3x4.jpg`
- 勾选"内容由 AI 生成"（AI 配音 + AI 画面）。

## 置顶评论
你家孩子看 YouTube 一般看什么？A 科普　B 动画　C 游戏视频　D 我也说不清😂

## 评论回复口径（手打，不发链接、不说"私信"）
- 问是什么 App / 求名字："这里不方便放，主页能看到名字～"
- 问片单从哪来："科学、历史、数学、编程都有，孩子从里面挑"
- 质疑打广告：坦诚说是我们自己做的；三条规矩不用工具也能照着做（先挑好片单、定个计时器、看完问孩子一个问题）。
- 分享自家做法的："这个办法很实在，学到了👍"

## 待确认
- **线上可用性**：本地 dev 里这些 YouTube Learning 模板（包括演示用的 "Science in the Garden — SciShow Kids"）由 seeder 插入时是草稿，是截图脚本 `tools/screen_demo/shots/youtube-learning-xhs.exs` 把 157 个改成已发布的。发布前请确认线上 Vantee Village 的 Youtube Learning 分类里真的有这些片单（至少这一个）。旁白没有说具体数量。
- "每天最多 20 分钟" 照 app 页头 "Watch & learn: up to 20 minutes."；按 vnt 的设计，第一个视频可以超过预算（之后只解锁放得下的），旁白没有展开这一点。
- 请听一遍 "比如这个片单" 那句：语音检查听成了 "篇单"（判定通过）。
