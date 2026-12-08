"""Every number in narration.json (EN + zh twin) / on screen for ep 7 "Guess the Next Word" (math-ai).
The zh twin uses its own tiny story (Chinese has no "the"): different words, the SAME counts and fractions (1/2, 1/3, 1/6),
the same loop, the same memory and limit lessons. Both are checked here.
Run: python3 studio/src/videos/2026-12-08-ai-next-word/verify.py"""
from collections import Counter
from fractions import Fraction as F

# ---------------------------------------------------------------------------------------------------------------------
# Story readers. A story = list of sentences, a sentence = list of words. Two honest ways to read "the next word":
#   in-sentence: only pairs inside one sentence (a sentence's last word has no next word);
#   stream:      the whole story as one line of words (a sentence's last word is followed by the next sentence's first).
# Every claim the episode makes must hold under BOTH readings, so a viewer can't argue with either.


def pairs(story, stream):
    if stream:
        words = [w for s in story for w in s]
        return list(zip(words, words[1:]))
    return [p for s in story for p in zip(s, s[1:])]


def after(story, prev, stream):
    """Counter of the words right after the word sequence `prev` (a tuple: one word, or several = longer memory)."""
    n = len(prev)
    seqs = [[w for s in story for w in s]] if stream else story
    c = Counter()
    for s in seqs:
        for i in range(len(s) - n):
            if tuple(s[i:i + n]) == prev:
                c[s[i + n]] += 1
    return c


def chances(c):
    tot = sum(c.values())
    return {w: F(k, tot) for w, k in c.items()}


def greedy(story, start, steps, stream):
    out = [start]
    for _ in range(steps):
        c = after(story, (out[-1],), stream)
        top = c.most_common()
        assert len(top) == 1 or top[0][1] > top[1][1], f'tie after {out[-1]}: {top}'  # no tie ever decides the loop
        out.append(top[0][0])
    return out


def pct(fr):
    return fr * 100


# ---------------------------------------------------------------------------------------------------------------------
# 1. EN tiny story: "The cat saw the dog. The dog saw the cat. The cat saw the bird."
EN = [s.lower().split() for s in ["The cat saw the dog", "The dog saw the cat", "The cat saw the bird"]]
assert sum(len(s) for s in EN) == 15
# 2. zh tiny story: 小猫看见小狗。小狗看见小猫。小猫看见小鸟。小鸟看见小猫。小狗看见小猫。小猫看见小狗。(each word one block)
ZH = [s.split() for s in ["小猫 看见 小狗", "小狗 看见 小猫", "小猫 看见 小鸟", "小鸟 看见 小猫", "小狗 看见 小猫", "小猫 看见 小狗"]]
assert sum(len(s) for s in ZH) == 18
assert ''.join(''.join(s) + '。' for s in ZH) == '小猫看见小狗。小狗看见小猫。小猫看见小鸟。小鸟看见小猫。小狗看见小猫。小猫看见小狗。'

for name, story, key, (cat, dog, bird) in (('EN', EN, 'the', ('cat', 'dog', 'bird')), ('ZH', ZH, '看见', ('小猫', '小狗', '小鸟'))):
    for stream in (False, True):
        # "find every 'the' (看见). There are six." / "Cat, dog, dog, cat, cat, bird." (zh: 小狗、小猫、小鸟、小猫、小猫、小狗)
        words = [w for s in story for w in s]
        assert words.count(key) == 6
        c = after(story, (key,), stream)
        assert c == Counter({cat: 3, dog: 2, bird: 1}), (name, c)
        assert 3 + 2 + 1 == 6 == sum(c.values())   # "one for every 'the'": the key word never ends a sentence
        p = chances(c)
        # cat: 3/6 = 1/2 = 50 %; dog (TRY-IT 1): 2/6 = 1/3, about 33 %; bird 1/6, about 17 %
        assert p[cat] == F(3, 6) == F(1, 2) and pct(p[cat]) == 50
        assert p[dog] == F(2, 6) == F(1, 3) and round(pct(p[dog])) == 33
        assert p[bird] == F(1, 6) and round(pct(p[bird])) == 17
        assert F(3, 6) + F(2, 6) + F(1, 6) == F(6, 6) == 1 == sum(p.values())   # "six sixths. One whole!"
        assert 50 + 33 + 17 == 100   # the rounded bar labels also add to 100: no "99 %" surprise on screen
        # "a word it never saw after 'the', like 'saw' (zh: 看见 itself), gets zero"
        never = 'saw' if name == 'EN' else '看见'
        assert c[never] == 0 and never in words

# 3. Writing by always taking the tallest bar: a loop. EN starts at "the", zh at 小猫.
for stream in (False, True):
    assert greedy(EN, 'the', 9, stream) == 'the cat saw the cat saw the cat saw the'.split()
    assert greedy(ZH, '小猫', 7, stream) == '小猫 看见 小猫 看见 小猫 看见 小猫 看见'.split()
    # "After cat, the most common next word is saw." (in-sentence: 2 of 2; stream: 2 of 3, 'the' 1)
    cc = after(EN, ('cat',), stream)
    assert cc.most_common(1)[0][0] == 'saw' and cc['saw'] == 2
    # "After saw, it's always 'the'."
    assert after(EN, ('saw',), stream) == Counter({'the': 3})
    # zh: 小猫后面最常出现的是看见 (in-sentence 3 of 3; stream 3 of 6: 看见 3, 小猫 2, 小狗 1)
    zc = after(ZH, ('小猫',), stream)
    assert zc.most_common(1)[0] == ('看见', 3) and all(k < 3 for w, k in zc.items() if w != '看见')
print('EN cat followers (stream):', dict(after(EN, ('cat',), True)), '| zh 小猫 followers (stream):', dict(after(ZH, ('小猫',), True)))

# 4. A longer memory. EN: remember three words "cat saw the" -> dog 1, bird 1, never cat.
#    zh: remember two words 小猫看见 -> 小狗 2 (两次), 小鸟 1, never 小猫.
for stream in (False, True):
    assert after(EN, ('cat', 'saw', 'the'), stream) == Counter({'dog': 1, 'bird': 1})
    assert after(ZH, ('小猫', '看见'), stream) == Counter({'小狗': 2, '小鸟': 1})

# 5. TRY-IT 2 (both languages, same counts): "I like pizza. I like cake. I want pizza. I like apples."
#    / 我喜欢披萨。我喜欢蛋糕。我想要披萨。我喜欢苹果。  After "I": like 3, want 1 -> 3/4 = 75 %.
T2 = [s.lower().split() for s in ["I like pizza", "I like cake", "I want pizza", "I like apples"]]
T2ZH = [s.split() for s in ["我 喜欢 披萨", "我 喜欢 蛋糕", "我 想要 披萨", "我 喜欢 苹果"]]
for story, i, like, want in ((T2, 'i', 'like', 'want'), (T2ZH, '我', '喜欢', '想要')):
    for stream in (False, True):
        c = after(story, (i,), stream)
        assert [w for s in story for w in s].count(i) == 4
        assert c == Counter({like: 3, want: 1})
        assert chances(c)[like] == F(3, 4) and pct(F(3, 4)) == 75

# 6. The limit: "the dog saw the bird" (zh 小狗看见小鸟): every pair is in the story, the sentence is not.
for story, sent, saw_bird in ((EN, 'the dog saw the bird'.split(), 'the cat saw the bird'.split()),
                             (ZH, '小狗 看见 小鸟'.split(), '小猫 看见 小鸟'.split())):
    ps = set(pairs(story, False))
    assert all(p in ps for p in zip(sent, sent[1:]))       # "Every pair of words in it comes from our story."
    assert sent not in story                                 # "the dog never saw the bird!"
    assert [s for s in story if s[-1] == sent[-1] and s[-2] == sent[-2]] == [saw_bird]   # "Only the cat did."
    # it can be written by a guesser that doesn't always take the tallest bar: every step has a chance above zero
    for k in range(1, len(sent)):
        assert after(story, (sent[k - 1],), False)[sent[k]] > 0

# 7. Scale facts [GPT3] Brown et al. 2020 (arXiv 2005.14165): 175 billion parameters (sec. 1); trained for a total of
#    300 billion tokens (Table 2.1 caption); context window n_ctx = 2048 tokens (sec. 2.1). zh: 1750亿, 3000亿.
assert 175 * 10**9 == 1750 * 10**8 and 300 * 10**9 == 3000 * 10**8
assert 2048 == 2 ** 11
assert 2048 // 1 == 2048        # "not one word back: up to two thousand forty-eight pieces"
assert 175 * 10**9 >= 10**9     # "billions of learned numbers"

# 8. End challenge (also in videos/<slug>/challenge_check.py): story of 50 words, "red" 10 times,
#    then ball 4, car 5, hat 1. Chance of ball = 4/10 = 40 %.
RED = {'ball': 4, 'car': 5, 'hat': 1}
assert sum(RED.values()) == 10
ans = pct(F(RED['ball'], 10))
assert ans == 40
slips = {'A forgot to divide': RED['ball'], 'B divided by all 50 words': pct(F(RED['ball'], 50)),
         "D car's chance": pct(F(RED['car'], 10)), 'E not ball': 100 - ans}
assert slips == {'A forgot to divide': 4, 'B divided by all 50 words': 8, "D car's chance": 50, 'E not ball': 60}
choices = [4, 8, 40, 50, 60]
assert sorted(set(choices)) == choices and [c for c in choices if c == ans] == [40] and ans not in slips.values()
assert pct(F(RED['hat'], 10)) == 10 and 10 not in choices   # hat (10 %) is not a choice: no second "wrong word" trap
# 4 + 5 + 1 = 10, 4/10 = 40/100
assert F(4, 10) == F(40, 100)

# 9. For ep 8 (creativity dial): the chances it reuses, exact.
EP8 = {'cat': F(1, 2), 'dog': F(1, 3), 'bird': F(1, 6)}
assert chances(after(EN, ('the',), False)) == EP8
print('all checks pass')
