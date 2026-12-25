# #29 · From 1 to 100, how many numbers are multiples of neither 6 nor 10?

Answer: **77**. Trap: **74** (crossing out 30, 60 and 90 twice (they're multiples of both 6 and 10)).

Cards: `question-en.png` / `answer-en.png` 1080×1350 (4:5): Facebook Page + YouTube Posts + TikTok;
`question-zh.png` / `answer-zh.png` 1080×1440 (3:4): Xiaohongshu. Re-render: `python3 posts/cards.py 29`.

## Day 1: post the question (no answer)

**Facebook Page** (photo post, `question-en.png`):
> A 5th-grade math question most adults get wrong 🤔
>
> From 1 to 100, how many whole numbers are multiples of neither 6 nor 10? 🔢
>
> Comment your answer, then try it on your kids or grandkids 👇
> #math #puzzle #parenting #homeschool

**YouTube Posts** (image post, `question-en.png`):
> 5th-grade math, and most adults get it wrong: From 1 to 100, how many whole numbers are multiples of neither 6 nor 10? 🔢 Comment your answer, then try it on your kids. Solution tomorrow 👇

**TikTok** (photo post, `question-en.png`), caption:
> 5th-grade math, and most adults get it wrong 🤔 From 1 to 100, how many whole numbers are multiples of neither 6 nor 10? 🔢 Comment your answer, then try it on your kids. Answer tomorrow 👇
> #math #puzzle #parenting #homeschool

**Xiaohongshu** (image note, `question-zh.png`), title:
> 1到100，不是6也不是10的倍数有几个？

Text:
> 五年级的数学题，很多大人都答错。
> 从1到100的整数中，既不是6的倍数、也不是10的倍数的有几个？
> 先别看评论，把答案写下来 👇
> 再拿去考考家里的孩子，看谁先答对。
> 明天公布答案。
> #数学思维 #小学数学 #容斥原理 #一起来烧脑 #亲子数学

Don't reply "wrong" to anyone on day 1: the argument in the comments is what spreads the post.

## Day 2: the answer

**Facebook / YouTube / TikTok**: comment the answer on your own post (on Facebook and YouTube with `answer-en.png`):
> Answer: 77, not 74! There are 16 multiples of 6 and 10 multiples of 10. But 30, 60 and 90 are on both lists, so only 16 + 10 − 3 = 23 numbers get crossed out. 100 − 23 = 77.
> Try it on your kids or grandkids tonight. Did they get it?
> More "looks easy, isn't" math every week: follow the page / subscribe.

**Facebook only**: add this line at the end of the answer:
> Did your grandkid get it? Give them a math coach → https://vantee.ai/gift?utm_source=facebook&utm_medium=social&utm_campaign=29-neither-6-nor-10

**Xiaohongshu**: add a comment with `answer-zh.png` and pin it:
> 答案：77个，不是74个！6的倍数有16个，10的倍数有10个。但30、60、90两边都算了一次，所以要去掉的只有 16 + 10 − 3 = 23 个。100 − 23 = 77。
> 今晚考考家里的孩子，看看他们能不能答对！

## What to note after 48 hours

| Platform | Views | Likes | Comments | Comments ÷ likes | Share of comments saying 74 |
|---|---|---|---|---|---|
| Facebook | | | | | |
| YouTube Posts | | | | | |
| TikTok | | | | | |
| Xiaohongshu | | | | | |

Comments ÷ likes above 1 means the trap worked (the triangle post that inspired these: 2.4).
Also note Facebook's "Who viewed your content" share aged 25–54 (the parents): the first batch was about 23%.
