"""Every number in narration.json / on screen for ep 8 "The Creativity Dial" (math-ai): temperature / sampling.
The dial's exact rule (truth): temperature T turns each chance p into p^(1/T), then re-shares them to add up to 1
(= softmax(logits / T)). T = 1/2 squares, T = 2 takes square roots, T -> 0 = always the top word (how apps treat 0).
Run: python3 studio/src/videos/2026-12-08-ai-creativity-dial/verify.py"""
from fractions import Fraction as F
import math

WORDS = ['dragon', 'cat', 'toaster']
P = {'dragon': F(1, 2), 'cat': F(1, 3), 'toaster': F(1, 6)}  # "Once upon a time, there was a…"


def dial(p, T):
    """p^(1/T), re-shared to add up to 1 (floats; exact Fractions for T = 1/2 below)."""
    q = {w: float(v) ** (1 / T) for w, v in p.items()}
    s = sum(q.values())
    return {w: v / s for w, v in q.items()}


def pct(x):
    return round(100 * x)


# 1. The chances (scene `chances`): in sixths 3 + 2 + 1 = 6 sixths = one whole.
assert sum(P.values()) == 1
sixths = {w: P[w] * 6 for w in WORDS}
assert [sixths[w] for w in WORDS] == [3, 2, 1] and sum(sixths.values()) == 6
assert max(P, key=P.get) == 'dragon'  # the top word

# 2. Dial 0 (scene `dial0`): always the top word. Check it is the limit of the rule: a tiny T gives dragon ~100 %.
d0 = dial(P, 0.01)
assert d0['dragon'] > 0.999999 and d0['cat'] < 1e-6 and d0['toaster'] < 1e-6

# 3. Try-it 1: "For lunch, I'll have…" noodles 1/2, pizza 2/5, salad 1/10. Dial 0 -> the biggest -> noodles.
LUNCH = {'pizza': F(2, 5), 'noodles': F(1, 2), 'salad': F(1, 10)}
assert sum(LUNCH.values()) == 1
tenths = {w: v * 10 for w, v in LUNCH.items()}
assert tenths == {'pizza': 4, 'noodles': 5, 'salad': 1}  # "two fifths is four tenths, one half is five tenths"
assert max(LUNCH, key=LUNCH.get) == 'noodles'
assert 2 > 1 and F(2, 5) < F(1, 2)  # the trap: the bigger top number (2) is the smaller chance

# 4. The spinner (scene `spinner`): slices of 360 degrees.
deg = {w: P[w] * 360 for w in WORDS}
assert deg == {'dragon': 180, 'cat': 120, 'toaster': 60} and sum(deg.values()) == 360

# 5. Try-it 2: 60 spins -> about 30 dragon, 20 cat, 10 toaster.
exp60 = {w: P[w] * 60 for w in WORDS}
assert exp60 == {'dragon': 30, 'cat': 20, 'toaster': 10}

# One simulated run of 60 spins (random.Random(745).choices('DCT', weights=[3, 2, 1], k=60), stored as a string so the
# screen never changes). The first three spins are the ones narrated: dragon, cat, dragon.
RUN = 'DCDTDCDDCCTTCCDCCDDDDTTDCDDCCCDDDCCDTCCDCDDDDTDDDDDDCTDDTCDD'
assert len(RUN) == 60 and RUN[:3] == 'DCD'
counts = {'dragon': RUN.count('D'), 'cat': RUN.count('C'), 'toaster': RUN.count('T')}
assert counts == {'dragon': 32, 'cat': 19, 'toaster': 9} and sum(counts.values()) == 60
assert all(counts[w] != exp60[w] and abs(counts[w] - exp60[w]) <= 2 for w in WORDS)  # close, not exact
# running count after each spin (for the on-screen tally): last row must equal the totals
tally = [(RUN[:i].count('D'), RUN[:i].count('C'), RUN[:i].count('T')) for i in range(1, 61)]
assert tally[-1] == (32, 19, 9)

# 6. Dial 1/2 (scene `cool`): square each part (3, 2, 1 -> 9, 4, 1), 14 parts in all.
parts = [3, 2, 1]
sq = [x * x for x in parts]
assert sq == [9, 4, 1] and sum(sq) == 14
cool = {w: F(s, 14) for w, s in zip(WORDS, sq)}
# exact rule with Fractions: p^2 re-shared gives the same as the squared parts re-shared
p2 = {w: P[w] ** 2 for w in WORDS}
assert {w: v / sum(p2.values()) for w, v in p2.items()} == cool
assert cool == {'dragon': F(9, 14), 'cat': F(4, 14), 'toaster': F(1, 14)}
assert F(1, 2) == F(7, 14) and cool['dragon'] > P['dragon']  # "before, one half = seven fourteenths; now nine"
assert cool['toaster'] < P['toaster']  # one sixth -> one fourteenth
assert (9 / 1) > (3 / 1)  # "three to one becomes nine to one"
assert all(abs(dial(P, 0.5)[w] - float(cool[w])) < 1e-12 for w in WORDS)
print('dial 1/2 %', {w: round(100 * float(cool[w]), 1) for w in WORDS})  # 64.3, 28.6, 7.1

# 7. Dial 1 = the plain spinner.
assert all(abs(dial(P, 1)[w] - float(P[w])) < 1e-12 for w in WORDS)
d1pct = {w: pct(float(P[w])) for w in WORDS}
assert d1pct == {'dragon': 50, 'cat': 33, 'toaster': 17}  # "fifty percent", "about seventeen"

# 8. Dial 2 (scene `hot`): square roots, re-shared. Dragon 50 -> about 42 %, toaster about 17 -> about 24 %.
hot = dial(P, 2)
roots = [math.sqrt(x) for x in parts]
assert all(abs(hot[w] - r / sum(roots)) < 1e-12 for w, r in zip(WORDS, roots))
hpct = {w: pct(hot[w]) for w in WORDS}
print('dial 2 %', {w: round(100 * hot[w], 2) for w in WORDS})
assert hpct == {'dragon': 42, 'cat': 34, 'toaster': 24}
assert hot['dragon'] < P['dragon'] and hot['toaster'] > P['toaster']  # closer together

# 9. Dial 10: all three close to one third: about 35, 34, 31 %.
d10 = dial(P, 10)
d10pct = {w: pct(d10[w]) for w in WORDS}
print('dial 10 %', {w: round(100 * d10[w], 2) for w in WORDS})
assert d10pct == {'dragon': 35, 'cat': 34, 'toaster': 31}
assert all(abs(d10[w] - 1 / 3) < 0.02 for w in WORDS)  # "close to one third", "almost a fair spinner"

# 10. The dial moves smoothly: the top word's chance only goes down as the dial goes up (for the animated sweep).
Ts = [0.05 * k for k in range(1, 401)]  # 0.05 .. 20
tops = [dial(P, T)['dragon'] for T in Ts]
assert all(a > b for a, b in zip(tops, tops[1:]))
toas = [dial(P, T)['toaster'] for T in Ts]
assert all(a < b for a, b in zip(toas, toas[1:]))

# 11. Math-used card: one third of sixty is twenty; 120 degrees.
assert F(1, 3) * 60 == 20 and F(1, 3) * 360 == 120

# 12. End challenge (also in videos/<slug>/challenge_check.py): sun 1/2, moon 1/4, star 1/4, dial 1/2.
CH = {'sun': F(1, 2), 'moon': F(1, 4), 'star': F(1, 4)}
assert sum(CH.values()) == 1
qparts = [CH[w] * 4 for w in CH]
assert qparts == [2, 1, 1]
qsq = [x * x for x in qparts]
assert qsq == [4, 1, 1] and sum(qsq) == 6
sun = F(qsq[0], sum(qsq))
assert sun == F(2, 3)
assert {w: (v ** 2) / sum(u ** 2 for u in CH.values()) for w, v in CH.items()}['sun'] == sun  # exact rule
# the slips, none equal to the answer
SLIPS = {'A moon/star new chance': F(1, 6), 'B squared, not re-shared': CH['sun'] ** 2,
         'C dial left alone': CH['sun'], 'E dial zero / squared part over the old 4 parts': F(4, 4)}
assert SLIPS['A moon/star new chance'] == F(qsq[1], 6)
assert all(v != sun for v in SLIPS.values())
wrong_way = math.sqrt(0.5) / (math.sqrt(0.5) + 2 * math.sqrt(0.25))  # square roots instead (dial 2): ~0.41
assert all(abs(wrong_way - float(v)) > 0.05 for v in list(SLIPS.values()) + [sun])
assert len(set(list(SLIPS.values()) + [sun])) == 5
print('all checks pass')
