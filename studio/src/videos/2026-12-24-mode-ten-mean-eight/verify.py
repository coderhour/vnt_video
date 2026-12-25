"""verify.py for 2026-12-24-mode-ten-mean-eight (amc_practice_amc8_mock_test_template:c2-481).
Seven positive integers, mean 8, median 9, only mode 10. Largest possible number: 21 (index 2). Variant (11, 10, 14): 33.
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
N, MEAN, MED, MODE = 7, 8, 9, 10; TOTAL = N*MEAN
choices = [11, 19, 21, 23, 24]
A = lists(N, MEAN, MED, MODE); best = max(L[-1] for L in A)
assert choices[2] == best == 21
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))
said("asked", f"seven times {w(MEAN)}, {w(TOTAL)}"); said("asked", f"it's {w(MED)}")
top = [L for L in A if L[-1] == best]; assert top == [(1, 2, 3, MED, MODE, MODE, best)]
# solution 1: the mode sits right of the median, at least twice; in seat 7 the largest is only the mode; else exactly two, all others once
assert all(MODE not in L[:4] and Counter(L)[MODE] >= 2 for L in A)
assert all(L[-1] == MODE for L in A if L[6] == MODE) and best > MODE
B = [L for L in A if L[6] != MODE]
assert B and all(L[4] == L[5] == MODE and Counter(L)[MODE] == 2 and max(v for x, v in Counter(L).items() if x != MODE) == 1 for L in B)
assert min(sum(L[:3]) for L in B) == 1 + 2 + 3 == 6
said("sol1-total", w(best) + " at most"); said("sol1-total", ws(top[0])); said("sol1-total", "choice " + "ABCDE"[2])
def last(*first): return TOTAL - sum(first)          # what the last seat gets
lock = MED + 2*MODE; share = TOTAL - lock
said("sol1-share", f"use {w(lock)}. {w(TOTAL)} minus {w(lock)} leaves {w(share)}"); said("sol1-total", f"Take six away from {w(share)}"); assert share - 6 == best
assert all(sum(L[:3]) + L[6] == share for L in B)
# solution 2: every triple that fits what a choice leaves
assert min(choices) > MODE
def fits(c): return [t for t in cwr(range(1, MED + 1), 3) if sum(t) == share - c]
assert fits(24) == [(1, 1, 1)] and fits(23) == [(1, 1, 2)] and (1, 2, 3) in fits(21) and not [L for L in A if L[-1] in (23, 24)]
for c in (24, 23, 21): said("sol2", f"Try {w(c)}: {w(share - c)} is left")
# traps as spoken
t = (1, 1, 1, MED, MODE, MODE); assert last(*t) == 24 and Counter(t)[1] == 3 > Counter(t)[MODE] == 2; said("traps", "Twenty-four: that's what you'd get if you put three ones")
t = (1, 1, 2, MED, MODE, MODE); assert last(*t) == 23 and Counter(t)[1] == Counter(t)[MODE]; said("traps", "Twenty-three: that's what you'd get if you used one, one and two")
assert MODE + 1 == 11; said("traps", "Eleven: that's what you'd get if you took one more than the mode, ten plus one")
t = (1, 3, 4, MED, MODE, MODE, 19); assert t in A; said("traps", "Nineteen can really happen: " + ws(t))
# variant
n, m, d, x = 7, *(11, 10, 14); V = lists(n, m, d, x); vb = max(L[-1] for L in V)
assert vb == 33 and [L for L in V if L[-1] == vb] == [(1, 2, 3, d, x, x, vb)]
said("variant", f"mean {w(m)} and median {w(d)}"); said("variant", "The only mode is fourteen")
said("variant-answer", f"seven times {w(m)}, {w(n*m)}. The {w(d)} sits in seat four"); said("variant-answer", w(vb) + " at most")
assert all(L[-1] == x for L in V if L[6] == x)       # the mode in seat 7 stops the largest there
k = d + 2*x; said("variant-answer", f"that's {w(k)}. {w(n*m)} minus {w(k)} leaves {w(n*m - k)}"); said("variant-answer", f"{w(n*m - k)} minus six is"); assert n*m - k - 6 == vb
print("OK: answer", best, "variant", vb)
