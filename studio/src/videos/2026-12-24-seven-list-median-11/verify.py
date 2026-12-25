"""verify.py for 2026-12-24-seven-list-median-11 (amc_practice_amc8_mock_test_template:c2-841).
Seven positive integers, mean 10, median 11, 12 strictly most common. Largest possible number: 29 (index 1). Variant (11, 8, 9): 45.
Full enumeration of sorted lists; every spoken list and number below is computed, then looked up in narration.json (said)."""
import json, os, re
from collections import Counter
from itertools import combinations_with_replacement as cwr
SC = {s["id"]: " ".join(s["lines"]) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
def w(n):
    if n < 20: return ONES[n]
    return "twenty thirty forty fifty sixty seventy eighty ninety".split()[n//10 - 2] + ("-" + ONES[n % 10] if n % 10 else "")
def ws(L): return ", ".join(map(w, L))
def said(scene, text): assert text.lower() in SC[scene].lower(), (scene, text)
def lists(n, mean, med, mode):
    """all sorted lists of n positive integers with this mean and median, `mode` strictly the most common"""
    T, out = n*mean, []
    def tail(p, r, lo, m):
        if m == 1:
            if r >= lo: yield p + (r,)
            return
        for x in range(lo, r//m + 1): yield from tail(p + (x,), r - x, x, m - 1)
    for left in cwr(range(1, med + 1), n//2):
        mid = med if n % 2 else 2*med - left[-1]
        for L in tail(left + (mid,), T - sum(left) - mid, mid, n - n//2 - 1):
            if clues(L, n, mean, med, mode): out.append(L)
    return out
def wins(L, mode):
    k = Counter(L); return k[mode] > max((v for x, v in k.items() if x != mode), default=0)
def median(L): L = sorted(L); n = len(L); return L[n//2] if n % 2 else (L[n//2 - 1] + L[n//2])/2
def clues(L, n, mean, med, mode): return len(L) == n and sum(L) == n*mean and median(L) == med and wins(L, mode)
N, MEAN, MED, MODE = 7, 10, 11, 12; TOTAL = N*MEAN
choices = [27, 29, 30, 32, 36]
A = lists(N, MEAN, MED, MODE); best = max(L[-1] for L in A)
assert choices[1] == best == 29
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))
said("asked", f"seven times {w(MEAN)}, {w(TOTAL)}"); said("asked", f"it's {w(MED)}")
top = [L for L in A if L[-1] == best]; assert top == [(1, 2, 3, MED, MODE, MODE, best)]
# solution 1: the mode sits right of the median, at least twice; in seat 7 the largest is only the mode; else exactly two, all others once
assert all(MODE not in L[:4] and Counter(L)[MODE] >= 2 for L in A)
assert all(L[-1] == MODE for L in A if L[6] == MODE) and best > MODE
B = [L for L in A if L[6] != MODE]
assert B and all(L[4] == L[5] == MODE and Counter(L)[MODE] == 2 and max(v for x, v in Counter(L).items() if x != MODE) == 1 for L in B)
assert min(sum(L[:3]) for L in B) == 1 + 2 + 3 == 6
said("sol1-total", w(best) + " at most"); said("sol1-total", ws(top[0])); said("sol1-total", "choice " + "ABCDE"[1])
def last(*first): return TOTAL - sum(first)          # what the last seat gets
use = 6 + MED + 2*MODE
said("sol1-total", f"One plus two plus three plus eleven plus twelve plus twelve is {w(use)}"); said("sol1-total", f"Take {w(use)} away from {w(TOTAL)}"); assert TOTAL - use == best
# solution 2: trades
start = (5, 6, 7, 11, 12, 12, 17); assert start in A; said("sol2", ws(start))
assert [a - b for a, b in zip(start, (1, 2, 3))] == [4, 4, 4]; trades = 12; assert start[-1] + trades == best
said("sol2", w(trades) + " trades in all"); said("sol2", f"seventeen climbs by {w(trades)}, to {w(best)} again")
for i in range(3):                                   # one more trade: a zero or a repeat
    q = [1, 2, 3]; q[i] -= 1; assert 0 in q or len(set(q)) < 3
assert not clues((1, 2, 3, 11, 11, 12, 30), 7, 10, 11, 12) and not clues((1, 2, 3, 10, 12, 12, 30), 7, 10, 11, 12)   # 11 and 12s can't shrink
# traps as spoken
t = (1, 1, 1, MED, MODE, MODE); assert last(*t) == 32 and Counter(t)[1] == 3 > Counter(t)[MODE] == 2; said("traps", w(last(*t)) + ": that's what you'd get if you put three ones")
assert Counter((1, 1, 2, MED, MODE, MODE))[1] == 2   # one, one, two: a tie
t = (1, 2, 3, MEAN, MODE, MODE); assert last(*t) == 30; said("traps", "Thirty: that's what you'd get if you put the mean, ten, in the middle seat")
t = (1, 2, 3, 4, MODE, MODE); assert last(*t) == 36 and MED - 4 == 7 == 36 - best; said("traps", "Thirty-six: that's what you'd get if you forgot the median and counted one, two, three, four")
said("traps", f"uses {w(MED - 4)} more")
t = (1, 3, 4, MED, MODE, MODE, 27); assert t in A; said("traps", "Twenty-seven can really happen: " + ws(t))
# variant
n, m, d, x = 7, *(11, 8, 9); V = lists(n, m, d, x); vb = max(L[-1] for L in V)
assert vb == 45 and [L for L in V if L[-1] == vb] == [(1, 2, 3, d, x, x, vb)]
said("variant", f"mean {w(m)} and median {w(d)}"); said("variant", "Nine appears more often")
said("variant-answer", f"seven times {w(m)}, {w(n*m)}. The {w(d)} sits in seat four"); said("variant-answer", w(vb) + " at most")
assert all(L[-1] == x for L in V if L[6] == x)       # the mode in seat 7 stops the largest there
s = 6 + d + 2*x; said("variant-answer", f"One plus two plus three plus eight plus nine plus nine is {w(s)}. {w(n*m)} minus {w(s)} is"); assert n*m - s == vb
print("OK: answer", best, "variant", vb)
