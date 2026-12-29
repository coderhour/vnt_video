"""nine-stickers-four-friends: brute force, and every spoken number re-derived."""
import json, os, re
from itertools import permutations, product
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = " ".join(l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]).lower()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()

def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")

def words(xs, sep=", ", last=None):
    xs = [w(x) for x in xs]
    return sep.join(xs) if last is None else sep.join(xs[:-1]) + last + xs[-1]

def says(*parts):
    """the narration really contains this sentence, built from computed numbers"""
    t = "".join(p if isinstance(p, str) else w(p) for p in parts).lower()
    assert t in TEXT, "not spoken: " + t

def splits(n, k):
    if k == 1: return [(n,)]
    return [(a,) + r for a in range(n + 1) for r in splits(n - a, k - 1)]

CH, IDX = [35, 56, 70, 84, 220], 1
S = [t for t in splits(9, 4) if min(t) >= 1]
ans = len(S)
assert ans == CH[IDX] and CH.count(ans) == 1
says(ans, " ways! Choice B.")

# Solution 1: cutting a row of 9 at 3 different gaps gives every split exactly once
def cuts(n, k):
    gaps = range(1, n)                       # gap g = after sticker g
    trip = [c for c in product(gaps, repeat=k - 1) if len(set(c)) == k - 1]
    return len(gaps), len(trip), {tuple(sorted(c)) for c in trip}
g, ordered, sets = cuts(9, 4)
assert {tuple(b - a for a, b in zip((0,) + c, c + (9,))) for c in sets} == set(S) and len(sets) == ans
says("nine stickers have ", g, " gaps")
says("eight times seven times six is ", ordered)
orders = len(list(permutations(range(3)))); assert ordered == orders * ans
says("three times two times one, ", orders, " orders"); says(ordered, " over ", orders, " is")

# Solution 2: lists of shares, biggest first
P = sorted({tuple(sorted(t, reverse=True)) for t in S}, reverse=True)
count = {p: len(set(permutations(p))) for p in P}
assert max(p[0] for p in P) == 6 and min(p[0] for p in P) == 3 and 4 * 2 == 8 < 9
for p in P: says(words(p))
says("That's ", len(P), " lists")
twelve = [p for p in P if count[p] == 12]
assert count[(6, 1, 1, 1)] == count[(3, 2, 2, 2)] == 4 and len(twelve) == 4 and all(len(set(p)) == 3 for p in twelve)
says("Four lists times twelve is ", 4 * 12); assert 4 * 12 + 4 + 4 == ans

# Traps
assert CH[0] == comb(7, 3) and CH[2] == comb(g, 4) and CH[3] == comb(9, 3) and CH[4] == len(splits(9, 4))
says("Choice A, ", CH[0]); says("Choice C, ", CH[2]); says("Choice D, ", CH[3]); says("Choice E, ", CH[4])

# Variant: 4 friends, 7 stickers
V = [t for t in splits(7, 4) if min(t) >= 1]
g, ordered, sets = cuts(7, 4)
assert len(V) == len(sets) == 20 and ordered == 120 and g == 6
says("Seven stickers in a row have ", g, " gaps"); says("six times five times four is ", ordered); says(ordered, " over six is"); says(len(V), " ways!")
# Drawn cuts in Composition.tsx (dividers after these stickers): each is a real share, nobody at zero
SRC = open(HERE + "/Composition.tsx").read()
def drawn(n, *cs):
    for c in cs:
        assert str(list(c)) in SRC and tuple(b - a for a, b in zip((0,) + c, c + (n,))) in (S if n == 9 else V), c
drawn(9, (2, 5, 6), (2, 5, 7)); drawn(7, (2, 4, 6))
for p in P: assert str(list(p)) in SRC
print("OK", ans, "variant", len(V))
