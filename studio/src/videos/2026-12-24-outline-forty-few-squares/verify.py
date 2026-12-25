"""Verify amc_practice_amc8_geometry_template:c1-214: fewest unit squares with perimeter 40, plus every spoken number."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    n = int(n)
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    if n < 1000: return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return _U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


CHOICES, CORRECT = [10, 18, 19, 20, 21], 2


def nb4(c): x, y = c; return [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]


def nb3(c):
    """triangle grid: (x, y) points up when x + y is even"""
    x, y = c
    return [(x - 1, y), (x + 1, y), (x, y - 1) if (x + y) % 2 == 0 else (x, y + 1)]


def per(S, nb): return sum(q not in S for c in S for q in nb(c))


def perims(nmax, nb, starts):
    """perimeters of ALL connected shapes with n cells, grown one cell at a time; also checks the gain of every single step"""
    k = len(nb(starts[0])); layer = {frozenset([s]) for s in starts}; out = {1: {k}}; gains = set()
    for n in range(2, nmax + 1):
        new = set()
        for S in layer:
            p = per(S, nb)
            for q in {q for c in S for q in nb(c)} - S:
                T = S | {q}; t = sum(r in S for r in nb(q)); g = per(T, nb) - p
                assert g == k - 2 * t; gains.add((t, g))
                mx, my = min(x for x, _ in T), min(y for _, y in T)
                if nb is nb3: mx -= (mx + my) % 2  # keep up and down triangles apart
                new.add(frozenset((x - mx, y - my) for x, y in T))
        layer = new; out[n] = {per(S, nb) for S in layer}
    return out, gains


P4, g4 = perims(8, nb4, [(0, 0)])
P3, g3 = perims(9, nb3, [(0, 0), (1, 0)])
assert all(max(P4[n]) == 2 * n + 2 for n in P4) and all(max(P3[n]) == n + 2 for n in P3)
assert dict(g4)[1] == 2 and dict(g4)[2] == 0 and all(g <= 0 for t, g in g4 if t >= 2) and dict(g3)[1] == 1
# every shape can be grown cell by cell, so the bounds hold for all n; a row / strip reaches them
row = lambda n: {(i, 0) for i in range(n)}
fewest4 = next(n for n in range(1, 99) if 4 + 2 * (n - 1) >= 40)
fewest3 = next(n for n in range(1, 99) if 3 + (n - 1) >= 24)
assert per(row(fewest4), nb4) == 40 and fewest4 == CHOICES[CORRECT] == 19
assert per(row(fewest3), nb3) == 24 and fewest3 == 22
# small cases by brute force agree with the same formula
assert all(min(n for n in P4 if p in P4[n]) == (p - 2) // 2 for p in range(4, 19, 2))
assert all(min(n for n in P3 if p in P3[n]) == p - 2 for p in range(3, 12))
# spoken numbers
assert 40 - 4 == 36 and 36 // 2 == 18 and 19 + 19 + 2 == 40
said("sol1-count", w(40 - 4) + " more"); said("sol1-count", w(18) + " new squares")
for n in (18, 19):
    for v in (n, 4 * n, n - 1, 2 * (n - 1), 4 * n - 2 * (n - 1)): said("sol2", w(v))
assert 4 * 18 - 2 * 17 == 38 < 40 == 4 * 19 - 2 * 18
# traps
assert 40 // 4 == 10 and 40 // 2 == 20 and per(row(20), nb4) == 42 and (40 + 2) // 2 == 21 and (40 - 2) // 2 == 19
# variant strip: 22 triangles in a zigzag have 11 bases on top, 11 below, 2 ends
S = row(22)
assert sum((x, -1) not in S for x, y in S if x % 2 == 0) == 11 == sum((x, 1) not in S for x, y in S if x % 2) and 11 + 11 + 2 == 24 and 24 - 3 == 21
# pre-pause figure: a chunky shape whose count and perimeter match no choice and not 40
PRE = {(0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (2, 1), (1, 2)}
assert len(PRE) == 7 not in CHOICES and per(PRE, nb4) == 12 and per(PRE, nb4) not in CHOICES
print("answer", fewest4, "variant", fewest3)
