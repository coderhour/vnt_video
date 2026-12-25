"""verify.py for 2026-12-24-six-list-mode-ten (amc_practice_amc8_mock_test_template:c2-711).
Six positive integers, mean 9, median 8, 10 strictly most common. Largest possible number: 25 (index 0). Variant (12, 9, 11): 40.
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
choices = [25, 26, 28, 30, 36]; A = lists(6, 9, 8, 10); best = max(L[-1] for L in A)
assert choices[0] == best == 25 and [L for L in A if L[-1] == best] == [(1, 2, 6, 10, 10, 25)]
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1])); said("asked", "six times nine, fifty-four"); said("asked", "two times eight, sixteen")
# solution 1
assert all(Counter(L)[10] >= 2 and 10 not in L[:3] and L[2] + L[3] == 16 for L in A)
assert all(16 - c <= 6 < c for c in range(10, 16))    # seat 3 at ten or more pushes seat 4 to six or less
assert all(L[-1] == 10 for L in A if L[5] == 10) and best > 10
B = [L for L in A if L[5] != 10]; assert all(L[2:5] == (6, 10, 10) and len(set(L)) == 5 and L[1] < 6 for L in B)
assert min(sum(L[:2]) for L in B) == 3; said("sol1-middle", "sixteen minus ten, six")
use = 1 + 2 + 6 + 10 + 10; said("sol1-total", f"One plus two plus six plus ten plus ten is {w(use)}"); said("sol1-total", f"Take {w(use)} away from fifty-four"); assert 54 - use == best
said("sol1-total", "Twenty-five at most! That's choice A"); said("sol1-total", ws((1, 2, 6, 10, 10, 25)))
# solution 2
assert min(choices) > 10; share = 54 - 26; assert 6 + 10 + 10 == 26 and share == 28; said("sol2", "Fifty-four minus twenty-six leaves twenty-eight")
def fits(c): return [t for t in cwr(range(1, 7), 2) if sum(t) == share - c]
assert 36 > share and 30 > share and share - 28 == 0 and fits(26) == [(1, 1)] and fits(25) == [(1, 2)]
assert not [L for L in A if L[-1] in choices[1:]]
# traps as spoken
t = (1, 1, 6, 10, 10); assert 54 - sum(t) == 26 and Counter(t)[1] == Counter(t)[10] == 2
assert all(L[0] + L[1] + L[5] == 28 for L in B)
t = (1, 1, 6, 10); assert 54 - sum(t) == 36 and len(t) + 1 == 5; said("traps", "used one, one, six and ten")
assert 6 + 10 + 10 + 30 == 56 > 54; said("traps", "already make fifty-six, more than fifty-four")
# variant
V = lists(6, 12, 9, 11); vb = max(L[-1] for L in V); assert vb == 40 and [L for L in V if L[-1] == vb] == [(1, 2, 7, 11, 11, 40)]
said("variant", "mean twelve and median nine. Eleven appears more often"); assert 6*12 == 72 and 2*9 == 18 and 18 - 11 == 7
said("variant-answer", "six times twelve, seventy-two. Seats three and four add up to eighteen"); said("variant-answer", "eighteen minus eleven, seven")
s = 1 + 2 + 7 + 11 + 11; said("variant-answer", f"One plus two plus seven plus eleven plus eleven is {w(s)}. Seventy-two minus {w(s)} is"); assert 72 - s == vb; said("variant-answer", "Forty at most")
assert all(L[-1] == 11 or L[2:5] == (7, 11, 11) for L in V)
print("OK: answer", best, "variant", vb)
