"""verify.py for 2026-12-01-four-numbers-six-primes (amc_practice_amc10_number_theory_template:c4-098).
Every number the narration states is checked here. Run: python3 verify.py"""
import json
import os
import sys
from itertools import permutations
from math import gcd

HERE = os.path.dirname(os.path.abspath(__file__))


def ok(nums):
    """every two share a factor > 1, no three do (all different)"""
    a, b, c, d = nums
    if len(set(nums)) < 4:
        return False
    pairs = [(a, b), (a, c), (a, d), (b, c), (b, d), (c, d)]
    if any(gcd(x, y) == 1 for x, y in pairs):
        return False
    trip = [(a, b, c), (a, b, d), (a, c, d), (b, c, d)]
    return all(gcd(gcd(x, y), z) == 1 for x, y, z in trip)


def brute(limit, step=1, start=2):
    """all quadruples a<b<c<d with sum <= limit (no assumption about their form)"""
    out = []
    for a in range(start, limit // 4 + 1, step):
        for b in range(a + step, (limit - a) // 3 + 1, step):
            g1 = gcd(a, b)
            if g1 == 1:
                continue
            for c in range(b + step, (limit - a - b) // 2 + 1, step):
                gac, gbc = gcd(a, c), gcd(b, c)
                if gac == 1 or gbc == 1 or gcd(g1, c) > 1:
                    continue
                for d in range(c + step, limit - a - b - c + 1, step):
                    if (gcd(a, d) > 1 and gcd(b, d) > 1 and gcd(c, d) > 1 and gcd(g1, d) == 1
                            and gcd(gac, d) == 1 and gcd(gbc, d) == 1):
                        out.append((a + b + c + d, (a, b, c, d)))
    return sorted(out)


# --- main question: brute force -------------------------------------------
B = brute(830)
assert B[0] == (718, (110, 182, 195, 231)), B[:3]
assert sum(1 for s, _ in B if s == 718) == 1          # unique minimum
assert sorted(set(s for s, _ in B)) == [718, 722, 782, 794, 818, 826, 828]
choices = [718, 722, 782, 794, 828]
assert choices[0] == min(s for s, _ in B)            # correct_index 0 = A
for ch in choices:                                    # every choice is reachable
    assert any(s == ch for s, _ in B), ch

# --- hook / asked ------------------------------------------------------------
assert 718 > 500 and min(choices) > 500
assert ok((6, 10, 15, 30)) is False
assert gcd(6, 10) == 2 and gcd(6, 15) == 3 and gcd(10, 15) == 5 and gcd(gcd(6, 10), 15) == 1
# no 4th number can join 6, 10, 15: to share with 6 it needs 2 or 3, but 2 is in 6 and 10, 3 in 6 and 15
assert not any(ok((6, 10, 15, d)) for d in range(2, 100000) if d not in (6, 10, 15))

# --- Solution 1: the square picture -----------------------------------------
# dots A top-left, B top-right, C bottom-right, D bottom-left
# links: top AB, right BC, bottom CD, left DA, diagonals AC, BD
def numbers(top, right, bottom, left, ac, bd):
    A = top * left * ac
    Bn = top * right * bd
    C = right * bottom * ac
    D = bottom * left * bd
    return A, Bn, C, D

PR = [2, 3, 5, 7, 11, 13]
assert 11 * 13 == 143 and 2 * 143 == 286
best = numbers(top=2, right=7, bottom=3, left=5, ac=11, bd=13)
assert best == (110, 182, 231, 195)
assert 2 * 5 * 11 == 110 and 2 * 7 * 13 == 182 and 7 * 3 * 11 == 231 and 3 * 5 * 13 == 195
assert ok(best) and sum(best) == 718
# swapping the diagonals -> 722 (choice B)
swap = numbers(2, 7, 3, 5, ac=13, bd=11)
assert sorted(swap) == [130, 154, 165, 273] and sum(swap) == 722 and ok(swap)

# all 6!/24 = 30 labelings with the six smallest primes
sums = {}
for perm in permutations(PR):
    n = numbers(*perm)
    assert ok(n)
    sums.setdefault(sum(n), set()).add(tuple(sorted(n)))
assert len({frozenset(v) for v in sums.values()}) >= 1
assert min(sums) == 718
assert sum(len(v) for v in sums.values()) == 30
# with 11 and 13 on the diagonals, the six side orders give 718, 722, 828, 852, 854, 874
side = sorted({sum(numbers(t, r, b, l, ac, bd)) for (t, r, b, l) in permutations([2, 3, 5, 7])
               for ac, bd in [(11, 13), (13, 11)]})
assert side == [718, 722, 828, 852, 854, 874], side

# --- Solution 2: what sits across from 13? ----------------------------------
def pair_sums(four):
    a, b, c, d = sorted(four)
    return sorted([a * b + c * d, a * c + b * d, a * d + b * c])

def case(t):
    rest = [p for p in PR if p not in (13, t)]
    x1, x2, _ = pair_sums(rest)
    return 13 * x1 + t * x2

assert pair_sums([2, 3, 5, 7]) == [29, 31, 41]
assert 13 * 29 == 377 and 11 * 31 == 341 and 377 + 341 == 718
assert pair_sums([2, 3, 5, 11]) == [37, 43, 61]
assert 13 * 37 + 7 * 43 == 782
assert pair_sums([2, 3, 7, 11]) == [43, 47, 83]
assert {t: case(t) for t in [11, 7, 5, 3, 2]} == {11: 718, 7: 782, 5: 794, 3: 948, 2: 1036}
# the formula "13 * one pair-sum + t * a different pair-sum" covers every labeling
for perm in permutations(PR):
    top, right, bottom, left, ac, bd = perm
    s = sum(numbers(*perm))
    # put 13 on a diagonal by symmetry: check the identity directly when bd == 13
    if bd == 13:
        assert s == 13 * (top * right + bottom * left) + ac * (top * left + right * bottom)
# within a case, 13 takes the smallest pair-sum and t the next: brute minimum per case agrees
for t in [11, 7, 5, 3, 2]:
    rest = [p for p in PR if p not in (13, t)]
    m = min(sum(numbers(tp, r, b, l, t, 13)) for tp, r, b, l in permutations(rest))
    assert m == case(t), (t, m)

# --- traps ----------------------------------------------------------------
assert 13 * 31 + 11 * 29 == 722                                  # B
c782 = numbers(top=2, right=11, bottom=3, left=5, ac=7, bd=13)   # C: 7 across from 13
assert sorted(c782) == [70, 195, 231, 286] and sum(c782) == 782 and ok(c782)
d794 = numbers(top=2, right=11, bottom=3, left=7, ac=5, bd=13)   # D: 5 across from 13
assert sorted(d794) == [70, 165, 273, 286] and sum(d794) == 794 and ok(d794)
e828 = numbers(top=2, right=7, bottom=5, left=3, ac=11, bd=13)   # E: 2 across from 5
assert sorted(e828) == [66, 182, 195, 385] and sum(e828) == 828 and ok(e828)
assert 13 * 29 + 11 * 41 == 828
assert 2 * 3 + 5 * 7 == 41 and 2 * 7 + 3 * 5 == 29 and 2 * 5 + 3 * 7 == 31

# --- variant: all four numbers odd -------------------------------------------
V = brute(2144, step=2, start=3)
assert V == [(2144, (273, 561, 595, 715))], V
OP = [3, 5, 7, 11, 13, 17]
assert pair_sums([3, 5, 7, 11]) == [68, 76, 92]
assert 17 * 68 + 13 * 76 == 2144 and 17 * 68 == 1156 and 13 * 76 == 988
vb = numbers(top=3, right=11, bottom=5, left=7, ac=13, bd=17)
assert sorted(vb) == [273, 561, 595, 715] and sum(vb) == 2144 and ok(vb)
assert min(sum(numbers(*p)) for p in permutations(OP)) == 2144

# --- narration sanity --------------------------------------------------------
n = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert lines[0] != "Hi, I'm Vantee."
sys.path.insert(0, os.path.join(HERE, "../../../../.claude/skills/math-explainer/scripts"))
try:
    import tts
    for l in lines:
        assert len(tts.caption(l, True)) <= 100, l
except ImportError:
    pass

meta_p = os.path.join(HERE, "../../../../videos/2026-12-01-four-numbers-six-primes/meta.json")
if os.path.exists(meta_p):
    meta = json.load(open(meta_p))
    assert len(meta["title"]) <= 60, len(meta["title"])
    for bad in ["718", "seven hundred eighteen"]:
        assert bad not in meta["title"] and bad not in meta["description"] and bad not in meta["pinned_comment"]

print("all checks pass:", len(lines), "lines")
