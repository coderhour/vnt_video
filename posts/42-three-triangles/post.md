# #42 · Three corner triangles of a rectangle are 15, 9 and 12: what's the middle triangle?

Answer: **24**. Trap: **36** (adding the three corner triangles, which is everything outside the middle one).

**Answer video on vantee.ai** (no login; one link per platform, so visits are counted apart):

Facebook:
> https://vantee.ai/fb/42-rectangle-three-triangles

YouTube:
> https://vantee.ai/yt/42-rectangle-three-triangles

TikTok:
> https://vantee.ai/tt/42-rectangle-three-triangles

Pinterest:
> https://vantee.ai/pin/42-rectangle-three-triangles

Cards: `question-en.png` / `answer-en.png` 1080×1350 (4:5): Facebook Page + YouTube Posts + TikTok + Pinterest;
`question-zh.png` / `answer-zh.png` 1080×1440 (3:4): Xiaohongshu. Re-render: `python3 posts/cards.py 42`.

## Day 1: post the question (no answer; links only in the first comments, the TikTok bio and the Pinterest pin)

**Facebook Page** (photo post, `question-en.png`):
> An 8th-grade math question most adults get wrong 🤔
>
> E is on side BC and F is on side DC of rectangle ABCD. Triangle ABE has area 15, triangle ECF has area 9 and triangle ADF has area 12. What is the area of the middle triangle AEF? 📐
>
> Comment your answer, then try it on your kids or grandkids. Answer video in the first comment 👇
> #math #puzzle #parenting #homeschool

**Facebook first comment**: post it right after the question, then pin it (text only, no answer):
> Got an answer? 🤔 Check it here. The video shows the answer, plus a shortcut most people never see (no sign-up needed) 👉 https://vantee.ai/fb/42-rectangle-three-triangles

**YouTube Posts** (image post, `question-en.png`):
> 8th-grade math, and most adults get it wrong: E is on side BC and F is on side DC of rectangle ABCD. Triangle ABE has area 15, triangle ECF has area 9 and triangle ADF has area 12. What is the area of the middle triangle AEF? 📐 Comment your answer, then try it on your kids. Solution tomorrow 👇

**YouTube first comment**: post it right after the question, then pin it (text only, no answer):
> Got an answer? 🤔 Check it here. The video shows the answer, plus a shortcut most people never see (no sign-up needed) 👉 https://vantee.ai/yt/42-rectangle-three-triangles

**TikTok** (photo post, `question-en.png`), caption:
> 8th-grade math, and most adults get it wrong 🤔 E is on side BC and F is on side DC of rectangle ABCD. Triangle ABE has area 15, triangle ECF has area 9 and triangle ADF has area 12. What is the area of the middle triangle AEF? 📐 Comment your answer, then try it on your kids. Answer video: link in bio 👆
> #math #puzzle #parenting #homeschool

**TikTok bio link** (Edit profile → Website; replace the previous post's link):
> https://vantee.ai/tt/42-rectangle-three-triangles

**Pinterest** (a pin, `question-en.png`; first time: do the setup at the top of the Image posts page):

1. On pinterest.com click Create → Pin and upload `question-en.png` (never the answer card).
2. Paste the title, description, link and alt text below, and pick the math puzzles board.
3. Tagged topics: math puzzles, brain teasers, middle school math, homeschool math.
4. Publish (or schedule it), then open the pin and click it once: it must land on the answer video. One pin a day is enough.

**Pinterest title**:
> 8th Grade Math Puzzle with Answer: Find the Middle Triangle's Area

**Pinterest description**:
> E is on side BC and F is on side DC of rectangle ABCD. Triangle ABE has area 15, triangle ECF has area 9 and triangle ADF has area 12. What is the area of the middle triangle AEF? Most adults get it wrong. Try it with your kids, then tap through for the video answer, step by step. No sign-up needed. A middle school math brain teaser for home, homeschool or class.

**Pinterest link**:
> https://vantee.ai/pin/42-rectangle-three-triangles

**Pinterest alt text**:
> Math puzzle card with a picture and the question: E is on side BC and F is on side DC of rectangle ABCD. Triangle ABE has area 15, triangle ECF has area 9 and triangle ADF has area 12. What is the area of the middle triangle AEF?

If Pinterest refuses the link: open it in a browser and paste the full address it lands on instead (the visit still counts as Pinterest).

**Xiaohongshu** (image note, `question-zh.png`), title:
> 长方形三个角的三角形是15、9、12，中间多大？

Text:
> 八年级的数学题，很多大人都答错。
> 长方形ABCD中，E在BC边上，F在DC边上。三角形ABE面积15，三角形ECF面积9，三角形ADF面积12。中间的三角形AEF面积是多少？
> 先别看评论，把答案写下来 👇
> 再拿去考考家里的孩子，看谁先答对。
> 明天公布答案。
> #数学思维 #初中数学 #面积 #一起来烧脑 #亲子数学

Don't reply "wrong" to anyone on day 1: the argument in the comments is what spreads the post.

## Day 2: the answer

**Facebook**: nothing (the first comment already links the answer video).

**Pinterest**: nothing (the pin already links the answer video).

**YouTube / TikTok**: comment the answer on your own post (on YouTube with `answer-en.png`):
> Answer: 24, not 36! 15 + 9 + 12 = 36 is everything OUTSIDE the middle triangle. Call the rectangle w by h with area S. From 15 and 12, BE = 30/w and DF = 24/h, and triangle ECF gives (h − BE)(w − DF) = 18. Multiply out: S − 54 + 720/S = 18, so S = 60 (or 12, too small to hold 36). A 10 × 6 rectangle works: 15, 9 and 12 check. Middle: 60 − 36 = 24.
> Try it on your kids or grandkids tonight. Did they get it?
> More "looks easy, isn't" math every week: follow the page / subscribe.

**Xiaohongshu**: add a comment with `answer-zh.png` and pin it:
> 答案：24，不是36！15 + 9 + 12 = 36 是中间三角形外面三块的和。设长方形长w、宽h，面积S。由15和12得 BE = 30/w，DF = 24/h；三角形ECF给出 (h − BE)(w − DF) = 18。展开：S − 54 + 720/S = 18，所以 S = 60（另一个解12太小，装不下36）。10 × 6 的长方形正好：15、9、12都对。中间：60 − 36 = 24。
> 今晚考考家里的孩子，看看他们能不能答对！

## What to note after 48 hours

| Platform | Views | Likes | Comments | Comments ÷ likes | Share of comments saying 36 |
|---|---|---|---|---|---|
| Facebook | | | | | |
| YouTube Posts | | | | | |
| TikTok | | | | | |
| Xiaohongshu | | | | | |

Comments ÷ likes above 1 means the trap worked (the triangle post that inspired these: 2.4).
Also note Facebook's "Who viewed your content" share aged 25–54 (the parents): the first batch was about 23%.
Pinterest is slow: after 30 days, note the pin's impressions, saves and outbound clicks instead.
