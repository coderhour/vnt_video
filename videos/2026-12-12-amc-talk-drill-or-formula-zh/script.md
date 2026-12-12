# AMC 家长话题 #3：刷10年真题，还是先学透公式？

系列总 brief：`videos/2026-12-12-amc-talk-force-zh/brief.md`。1080×1920 短视频，约 50–55 秒，中文，小红书。无产品、无链接。

**验证的痛点**：刷了很多题，换个数字还是错。
**讨论结构**：站队。真题派和方法派都有道理，评论区会分成两派；中间一道例题能让人停下来算一算。

> **成片说明**：25 项相加是 24 次加法，旁白和正文已改成「二十四次」。成片旁白以 `studio/src/videos/2026-12-12-amc-talk-drill-or-formula-zh/short/narration.json` 为准；封面改成两张便签「是题刷得还不够？／还是方法不对？」。

## 1. 封面（3:4）

- 主标题（两行大字，家长心声）：**刷到第5套真题**／**同一类题还在错**
- 副标题：是刷得不够，还是方法不对？
- 画面：左半边是一大摞打印好的真题（蓝调），右半边是一张写满整洁公式的草稿纸（紫调），中间一道竖线；纸上没有可读文字。

## 2. 分镜

| 时间 | 画面 | 屏幕字幕 |
|---|---|---|
| 0–4s | 晚上，家长在台灯下改真题，红笔停在一道题上 | 刷到第5套，同一类题又错了 |
| 4–8s | 家长放下红笔，揉眉心 | 是刷得不够，还是方法不对？ |
| 8–18s | 左屏：真题派卡片 + 计时做题的剧照 | A 真题派：真题最像考试，题感是刷出来的 |
| 18–28s | 右屏：方法派卡片 + 错题本剧照 | B 方法派：同一类题，换个数字照样错 |
| 28–42s | Remotion 例题动画（见第4节） | 3 + 7 + 11 + … + 99 = ? |
| 42–50s | 左右分屏合拢成一个问号 | 先刷题找漏洞？还是先学方法再刷题？ |
| 50–55s | 结尾卡 | 你家是哪一派？ |

## 3. 旁白

## hook
- 晚上改孩子的第五套真题，红笔停在一道题上：同一类题，又错了。
- 你是不是也想过：是题刷得还不够，还是方法不对？

## campA
- 有的家长说：真题最重要。
- 真题最像考试，题感和速度，都是一套一套刷出来的。

## campB
- 也有家长说：先学方法。
- 刷了十套，同一类题换个数字，照样错。

## example
- 比如这一题：3 加 7 加 11，一直加到 99，等于多少？
- 一项一项加，要加二十四次，很容易算错。
- 如果知道等差数列的公式：先数有几项，99 减 3，除以 4，再加 1，一共25项。
- 首项加末项，3 加 99 等于 102，乘以 25，再除以 2，等于 1275。

## both
- 但方法派也得承认：只会公式，不做真题，考场上照样会慌，会超时。

## question
- 所以问题可能不是二选一，而是顺序：
- 先刷题，找到漏洞再补方法？还是先学透方法，再用真题检验？

## end
- 你家是哪一派？评论区说说你家现在是怎么练的。

> 可替换：如果你家真的经历过"刷了很多套还是错同一类题"，把 campB 换成"我家孩子刷到第五套的时候，我发现……"。

## 4. 例题动画（Remotion，不用 AI 图）

题目：3 + 7 + 11 + … + 99 = ?（已核对：项数 (99 − 3) ÷ 4 + 1 = 25；和 (3 + 99) × 25 ÷ 2 = 1275。）

- 左边"一项一项加"：数字一个个往上累加，计数器跳到 25 次，中途闪一下红色的算错。
- 右边"公式"：三行依次出现
  - 项数 = (99 − 3) ÷ 4 + 1 = 25
  - 和 = (3 + 99) × 25 ÷ 2
  - = 1275 ✓
- 结尾两边同时停住：左边还在加，右边已经打钩。

## 5. 画面提示词（tools/gen_image.py，9:16，2K；hook 之后每张都用 hook.jpg 作参考）

风格前缀同 #1："Cinematic realistic photo, soft evening light, film grain, 35mm, shallow depth of field, muted warm white, deep navy and soft violet tones, candid moment, no text, no logos, no readable writing on paper." hook 之后加："Same family and same home as the reference photo (same boy, same dad, same clothes)."

家庭：North American suburban home, a Chinese-American family; a 12-year-old Chinese boy, his Chinese dad (around 42, glasses, navy sweater).
- hook: a thick stack of printed practice tests lands on a kitchen table, the boy's hands reach for it, dad's hand holding a kitchen timer in the background.
- campA: the boy working fast on a printed test, a timer on the table, cool navy light.
- campB: an open notebook of corrected mistakes, the boy frowning at a red-circled problem (no readable text), soft violet light.
- question: dad and son side by side at the table, the stack of tests on one side and a neat notebook on the other.
- end: the table at night, the test stack and the notebook next to each other under a lamp.

## 6. 小红书正文

**AMC 8：刷真题还是先学公式？**

改到第五套真题，同一类题，又错了。
是题刷得还不够，还是方法不对？

家长们大概分成两派：

🅰️ 真题派：真题最像考试，题感和速度都是一套一套刷出来的。
🅱️ 方法派：刷了十套，同一类题换个数字照样错。

举个例子：3 + 7 + 11 + … + 99 = ?
一项一项加要加24次；用等差数列公式，两行就出来：
项数 = (99 − 3) ÷ 4 + 1 = 25
和 = (3 + 99) × 25 ÷ 2 = 1275

但只会公式、不做真题，考场上一样会慌、会超时。

所以也许不是二选一，而是顺序：
先刷题找漏洞再补方法？还是先学透方法再用真题检验？

你家是哪一派？现在是怎么练的？

**Tags：** #AMC8 #AMC数学竞赛 #美国数学竞赛 #数学竞赛 #刷题 #海外育儿 #北美华人 #数学思维

## 7. 置顶评论

想看看大家的情况👇
你家孩子最常错的是哪一类题？
① 计数/概率 ② 几何 ③ 数论 ④ 代数/应用题

（作用：把"派别"讨论落到具体弱项，第二轮方法 / 方案视频讲"一道错题怎么变成一类题"。）

## 8. 评论回复口径

- 真题派："同意，限时做真题是绕不过去的。您家一般一周做几套？错题怎么处理？"
- 方法派："一类题反复错，确实是方法没打通。您家孩子是在哪一类上最明显？"
- 有人给出例题的其他解法（比如配对相加）：点赞并回复"这个也很漂亮"，鼓励大家晒解法。
- 问"公式在哪学"：说明账号里有核心公式系列视频（站内，不给外链），不说私信。
