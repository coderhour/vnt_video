#!/usr/bin/env python3
"""AMC 8 · 饭桌一问 (parent image notes for the *-zh formula videos): writes videos/<slug>/fanzhuo/note.md from
studio/src/fanzhuo.json (cards: studio/src/FanzhuoCards.tsx, rendered by `python3 tools/xhs_cards.py fanzhuo`).

  python3 tools/fanzhuo.py            # every note
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAGS = '#AMC8 #饭桌一问 #数学思维 #小学数学 #亲子数学 #AMC8备考'


def note(n):
    videos = '、'.join(f'「{v["title"]}」' for v in n['videos'])
    k = len(n['practice'])
    return f"""# AMC 8 · 饭桌一问 #{n['num']} · {n['topic']}

小红书：00.png … 05.png，按顺序上传。微信：00–03.png + wechat-04.png + wechat-05.png。
练习题（私信 / 自动回复发送）：practice-00.png（题目，可打印）、practice-01.png（答案）。
重新生成：`python3 tools/xhs_cards.py fanzhuo-{n['slug']}`；本文件：`python3 tools/fanzhuo.py`（数据在 studio/src/fanzhuo.json）。
发之前，主页合集里要先有 {videos}。

## 小红书

### 标题（≤20字）
{n['title']}

### 正文
今晚吃饭的时候，试着问孩子一句👇
「{n['q']}」

不用纸笔，30秒，听一遍就能答。
很多孩子会脱口而出一个答案……先别看答案，问完再翻到第3张～

{n['trapName']}，AMC 8 里经常考。
第4张还有一道追问，可以接着聊。

孩子想知道为什么？完整讲解视频在主页合集里📺

想要更多这样的练习题？评论区回复「练习」，私信发你一页打印版📄（{k}道题，从易到难，附答案）

你家孩子第一次答的是多少？评论区说说～

{TAGS} #{n['topic']}

### 自己的第一条评论（发布后马上发，置顶）
先别看答案！你家孩子答的是多少？评论区说说👇 想要练习题的回复「练习」，我一个一个私信发～

### 回复「练习」的人
1. 评论里回：「已私信～」
2. 私信（只发图片和下面这段，不要写网址、不要提其他平台或搜索引擎，小红书会限流）：
   「你好～这是饭桌一问 #{n['num']} · {n['topic']} 的练习题📄 第1张是题目，可以直接打印，第2张是答案和讲解。
   做错的题，主页合集里的讲解视频都讲了。每周会更新一道饭桌一问，关注一下就不会错过～」
   然后发 practice-00.png、practice-01.png。

### 回复模板
- 答对（{n['answer']}）：「厉害！👍 再追问一句试试：{n['follow']['q']}」
- 答错：「很多孩子都这么答！{n['hint']}～」
- 问孩子几年级可以学：「三四年级就可以玩这类题，AMC 8 一般五六年级开始准备～」
- 问更多资料：「回复「练习」就私信发你～ 每周更新一道饭桌一问」

## 微信

图片用 00–03.png + wechat-04.png（视频号主页）+ wechat-05.png（关注后回复「练习」）。
- 公众号「图片消息」（小绿书）或视频号图文：标题、正文同上，把「评论区回复「练习」，私信发你」改成「关注后回复「练习」，自动发你」，「主页合集」改成「视频号主页」。
- 公众号后台：自动回复 → 关键词回复，关键词「练习」→ 回复图片 practice-00.png、practice-01.png（全部回复）。
  一个关键词对应所有饭桌一问时，回复最新一期的；旧的可以用「练习{n['topic']}」这样的关键词。
- 朋友圈 / 家长群：直接发 00–03.png，配一句「今晚饭桌上问问孩子👇」，不用发练习卡。
- 视频号和公众号都不能放外链；Vantee 的 logo 在每张图上。
"""


def main():
    for n in json.loads((ROOT / 'studio/src/fanzhuo.json').read_text()):
        out = ROOT / 'videos' / n['slug'] / 'fanzhuo' / 'note.md'
        out.parent.mkdir(exist_ok=True)
        out.write_text(note(n))
        print(out.relative_to(ROOT))


if __name__ == '__main__':
    main()
