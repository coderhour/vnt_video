"""Verify 2026-12-24-one-is-the-mean (amc_practice_amc8_mock_test_template:c2-324): brute force plus every spoken number."""
import json
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    """number -> spoken words"""
    if n < 20: return U[n]
    if n < 100: return T[n // 10 - 2] + ("-" + U[n % 10] if n % 10 else "")
    return U[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
def fr(f): return f"{W(f.numerator)} over {W(f.denominator)}"
def lst(xs): return ", ".join(map(W, xs[:-1])) + " and " + W(xs[-1])
D = json.load(open(Path(__file__).with_name("narration.json")))
TXT = {s["id"]: " ".join(s["lines"]).lower() for s in D["scenes"]}
def said(scene, *parts):
    """every derived phrase is really in that scene's spoken text"""
    for p in parts: assert p.lower() in TXT[scene], (scene, p)
def check_choices(vals, ans, i):
    assert vals[i] == ans and len(set(vals)) == 5
    said("question", *[f"choice {c}: {fr(v)}" for c, v in zip("ABCDE", vals)])
    for sc in ("intro", "asked", "try1", "sol1-total"): assert fr(ans) not in TXT.get(sc, "")

def is_good(s): return any(2 * s[i] == sum(s) - s[i] for i in range(3))
def solve(N):
    S = list(combinations(range(1, N + 1), 3)); g = [s for s in S if is_good(s)]; by = {}
    for a, b, c in g:
        assert b - a == c - b            # the mean is the middle one, with equal gaps
        by.setdefault(b - a, []).append((a, b, c))
    assert all((s[1] - s[0] == s[2] - s[1]) == is_good(s) for s in S)
    return S, g, by
S, good, by = solve(9); ans = F(len(good), len(S)); assert ans == F(4, 21)
C = [F(1, 7), F(4, 21), F(2, 9), F(1, 3), F(8, 21)]
check_choices(C, ans, 1)
assert is_good((2, 5, 8)) and 2 + 8 == 10 and 10 // 2 == 5
assert 9 * 8 * 7 == 504 and 3 * 2 * 1 == 6 and 504 // 6 == 84 == len(S); said("sol1-total", W(504), W(84) + " sets")
n = {g: len(v) for g, v in by.items()}; assert n == {1: 7, 2: 5, 3: 3, 4: 1} and 1 + 5 + 5 == 11 > 9
sp = lambda s: ", ".join(map(W, s))
for g in (1, 2): said("sol1-count", f"gap {W(g)} starts with {sp(by[g][0])} and ends with {sp(by[g][-1])}. that's {W(n[g])} sets")
said("sol1-count", "gap three: " + ". ".join(sp(s) for s in by[3]) + ". three sets", "just " + sp(by[4][0]))
said("sol1-answer", " plus ".join(W(n[g]) for g in (1, 2, 3, 4)) + f" is {W(len(good))} good sets out of {W(84)}", fr(ans) + "!"); assert (16 // 4, 84 // 4) == (4, 21)
# solution 2: the two ends
ends = [p for p in combinations(range(1, 10), 2) if sum(p) % 2 == 0]; oo = [p for p in ends if p[0] % 2]
assert sorted(ends) == sorted((a, c) for a, b, c in good) and (len(oo), len(ends) - len(oo)) == (10, 6) == (5 * 4 // 2, 4 * 3 // 2)
said("sol2", "is ten pairs", "is six pairs", f"ten plus six is {W(len(ends))}")
# traps
assert C[4] == F(2 * len(good), 84) == F(32, 84)
assert C[0] == F(n[1] + n[2], 84) == F(12, 84)
assert C[3] == F(4 * n[1], 84) == F(28, 84)
assert C[2] == F(len(good), 9 * 8) == F(16, 72)
said("traps", *[f"choice {c}, {fr(C[i])}, is {W(k)} over {W(m)}" for i, c, k, m in ((4, "E", 32, 84), (0, "A", 12, 84), (3, "D", 28, 84), (2, "C", 16, 72))])
# variant 1..7
VS, vg, vb = solve(7); assert 7 * 6 * 5 == 210 and 210 // 6 == 35 == len(VS) and {g: len(x) for g, x in vb.items()} == {1: 5, 2: 3, 3: 1} and vb[3] == [(1, 4, 7)]
v = F(len(vg), len(VS)); assert v == F(9, 35) and v not in C
said("variant-answer", W(210), W(35) + " sets", "is nine good sets", fr(v) + "!")
assert 1 + 4 + 4 > 7  # variant: gap four is too big
assert 4 * 7 == 28
# what the scenes draw: every good trio has its mean, the other sets don't, and each ball sits on its own number
import re
SRC = Path(__file__).with_name("Composition.tsx").read_text()
mean_of = lambda s: [x for x in s if 2 * x == sum(s) - x]
def check_line(name, N, hops, out):
    x0, y, st, d = map(int, re.search(rf"const {name}: NLg = {{ x0: (\d+), y: (\d+), st: (\d+), d: (\d+) }}", SRC).groups())
    xs = {n: x0 + (n - 1) * st for n in range(1, 2 * N)}
    assert st > d and xs[out] + 165 <= 1880                       # balls and the "not on the list" label clear each other and the edge
    drawn = [(p, p + g, p + 2 * g) for g, last in hops.items() for p in range(1, last + 1)]
    all_ = list(combinations(range(1, N + 1), 3))
    assert len(set(drawn)) == len(drawn) and all(max(t) <= N and mean_of(t) == [t[1]] for t in drawn)
    assert all(xs[t[1]] - xs[t[0]] == xs[t[2]] - xs[t[1]] for t in drawn)   # the two arcs are equally wide
    assert all(not mean_of(t) for t in set(all_) - set(drawn))
    g = (out - 1) // 2
    assert g == max(hops) + 1 and out == 1 + 2 * g > N and f"<TooBig L={{{name}}} g={{{g}}}" in SRC   # first gap that falls off
    return len(drawn), len(all_)
for a, b in ((1, 7), (1, 5)): assert f"stepKeys({a}, {b}, l" in SRC
for g, b in ((1, 5), (2, 3)): assert f"const g{g} = stepKeys(1, {b}," in SRC
assert "const p = Math.round(pAt(keys, f))" in SRC and "x={xs[i]} y={L.y} d={L.d} label={p + i * g}" in SRC and "nx(L, p + i * g)" in SRC
assert check_line("LC", 9, {1: 7, 2: 5, 3: 3, 4: 1}, 11) == (16, 84)
assert check_line("LV", 7, {1: 5, 2: 3, 3: 1}, 9) == (9, 35)
print("OK: 4/21 (B), variant 9/35")
