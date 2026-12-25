"""verify.py for 2026-12-24-mode-twelve-smallest-ten (amc_practice_amc8_mock_test_template:c2-660).
Seven positive integers, mean 10, median 9, 12 strictly most common. Greatest possible SMALLEST number: 8 (index 3). Variant (14, 13, 17): 11.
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
choices = [5, 6, 7, 8, 9]; A = lists(7, 10, 9, 12); best = max(L[0] for L in A)
assert choices[3] == best == 8 and [L for L in A if L[0] == best] == [(8, 8, 9, 9, 12, 12, 12)]
said("question", "Five, six, seven, eight, or nine"); said("asked", "seven times ten, seventy"); said("asked", "it's nine")
# solution 1: two or three twelves, all right of the median
assert {Counter(L)[12] for L in A} == {2, 3} and all(12 not in L[:4] for L in A)
two = [L for L in A if Counter(L)[12] == 2]; three = [L for L in A if Counter(L)[12] == 3]
assert all(len(set(L[:4])) == 4 for L in two) and max(L[0] for L in two) == 9 - 3 == 6; said("sol1-two", "one less, two less, three less. So seat one gets six at most")
use = 3*12 + 9; left = 70 - use; assert (use, left) == (45, 25) and all(sum(L[:3]) == left for L in three)
said("sol1-three", f"that's {w(use)}"); said("sol1-three", f"Seventy minus {w(use)} leaves {w(left)}")
assert 3*9 == 27 > left >= 3*8; said("sol1-three", "three nines, twenty-seven"); said("sol1-three", "Eight! That's choice D")
assert 8 + 8 + 9 == left; said("sol1-check", "Eight, eight and nine make " + w(left)); said("sol1-check", ws((8, 8, 9, 9, 12, 12, 12)))
# solution 2
assert [t for t in cwr(range(9, 10), 3)] == [(9, 9, 9)] and 4 + 1 == 5 > 3      # four nines need five twelves
assert all(max(Counter((8,) + t + (9,)).values()) >= 2 for t in cwr((8, 9), 2))
assert 36 + 8 + 9 == 53 and 70 - 53 == 17 and [t for t in cwr((8, 9), 2) if sum(t) == 17] == [(8, 9)]
said("sol2", "that's fifty-three. Seventeen is left for seats two and three: eight and nine")
assert not [L for L in A if L[0] == 8 and Counter(L)[12] != 3]      # an eight in front needs three twelves
# traps as spoken
for L in ((6, 7, 8, 9, 12, 12, 16), (5, 6, 7, 9, 12, 12, 19)): assert L in A; said("traps", ws(L))
assert not [L for L in A if L[0] in (7, 9)]           # 7 = how many numbers; no list even has smallest 7
# variant
V = lists(7, 14, 13, 17); vb = max(L[0] for L in V); assert vb == 11 and [L for L in V if L[0] == vb] == [(11, 11, 12, 13, 17, 17, 17)]
said("variant", "mean fourteen and median thirteen. Seventeen appears more often"); assert 7*14 == 98; said("variant-answer", "seven times fourteen, ninety-eight")
assert {Counter(L)[17] for L in V} == {2, 3} and max(L[0] for L in V if Counter(L)[17] == 2) == 10; said("variant-answer", "So seat one gets ten at most")
assert 3*17 + 13 == 64 and 98 - 64 == 34 == 11 + 11 + 12 and 3*12 == 36 > 34; said("variant-answer", "make sixty-four. That leaves thirty-four"); said("variant-answer", "Three twelves would be thirty-six")
said("variant-answer", "Eleven at most"); said("variant-answer", "eleven, eleven, twelve, thirteen, and three seventeens")
print("OK: answer", best, "variant", vb)
