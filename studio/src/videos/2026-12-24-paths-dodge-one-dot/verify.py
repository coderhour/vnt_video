"""Verify every number in 2026-12-24-paths-dodge-one-dot. Spoken lines are rebuilt from computed values and must be in narration.json."""
import json, os
from itertools import combinations, permutations, product
from fractions import Fraction as F
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n >= 100:
        return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")


def said(text):
    """text (built from computed numbers) is spoken in some line"""
    assert any(text.lower() in l.lower() for l in LINES), text


def lst(ns, last=" or "):
    ns = [w(n) for n in ns]
    return ", ".join(ns[:-1]) + last + ns[-1]


def bank(qid, answer):
    """choices as in the bank (copied, order kept)"""
    p, q = qid.split(":")
    f = f"/home/brad/code/vnt/priv/quiz_banks/{p}.json"
    if os.path.exists(f):
        d = json.load(open(f))
        q = next(x for x in d["questions"] if x["id"] == q)
        got = [int(c.strip("\\()")) for c in q["choices"]]
        assert got == CHOICES and got[q["correct_index"]] == answer
    said(lst(CHOICES, ", or ") + "?")
    said(f"{w(answer)} {UNIT}! Choice {'ABCDE'[CHOICES.index(answer)]}")


UNIT = "paths"
CHOICES = [12, 17, 18, 20, 35]


def paths(x, y):
    """every path as its list of points"""
    out = []
    for ups in combinations(range(x + y), y):
        p, pts = (0, 0), [(0, 0)]
        for i in range(x + y):
            p = (p[0], p[1] + 1) if i in ups else (p[0] + 1, p[1])
            pts.append(p)
        out.append(pts)
    return out


def pt(p):
    return f"{w(p[0])}, {w(p[1])}"


END, DOT = (4, 3), (2, 1)
A = paths(*END)
bad = [p for p in A if DOT in p]
safe = [p for p in A if DOT not in p]
bank("amc_practice_amc8_mock_test_template:c2-315", len(safe))
said(f"from the point {pt((0, 0))} to the point {pt(END)}"); said(f"through the point {pt(DOT)}")
said(f"{w(sum(END))} steps: {w(END[0])} rights and {w(END[1])} ups")
assert 7 * 6 * 5 == 210 and 210 // 6 == len(A) == 35
said(f"Seven times six times five is {w(210)}"); assert len(set(permutations(range(3)))) == 3 * 2 == 6; said(f"three times two, or six, orders. Divide by six: {w(len(A))} paths")
to, fro = len(paths(*DOT)), len(paths(END[0] - DOT[0], END[1] - DOT[1]))
assert (to, fro) == (3, 6) and 4 * 3 // 2 == fro and to * fro == len(bad) == 18
said(f"That's {w(to)} ways to get there"); said(f"Four times three is {w(12)}"); said(f"Halve it: {w(fro)} ways to finish")
said(f"{w(to)} times {w(fro)} is {w(len(bad))} bad paths")

# solution 2: the grid of counts
N = {}
for y in range(END[1] + 1):
    for x in range(END[0] + 1):
        N[x, y] = 0 if (x, y) == DOT else 1 if 0 in (x, y) else N[x - 1, y] + N[x, y - 1]
        assert N[x, y] == sum(DOT not in p for p in paths(x, y))
row = lambda y, n=5: ", ".join(w(N[x, y]) for x in range(n))
said("the second row goes " + row(1)); said("The third row goes " + row(2)); said("The top row starts " + row(3, 4))
said(f"{w(N[3, 3])} plus {w(N[4, 2])}, {w(N[END])} again")

# traps
assert CHOICES[2] == len(bad) and CHOICES[4] == len(A)
via = {q: sum(q in p for p in A) for q in ((0, 3), (1, 2), (2, 1), (3, 0))}      # all paths split by the point after 3 moves
assert via == {(0, 3): 1, (1, 2): 12, (2, 1): 18, (3, 0): 4} and sum(via.values()) == len(A)
assert via[1, 2] == CHOICES[0] == len(paths(1, 2)) * len(paths(3, 1)) and (len(paths(1, 2)), len(paths(3, 1))) == (3, 4)
assert not [p for p in A if (1, 2) in p and DOT in p]
assert len(paths(3, 3)) == CHOICES[3]

# variant
V = paths(5, 2); D = (3, 1)
vb, vs = sum(D in p for p in V), sum(D not in p for p in V)
assert len(V) == 7 * 6 // 2 and len(paths(*D)) == 4 and len(paths(2, 1)) == 3 and vb == 12
said(f"to {pt((5, 2))}, still"); said(f"the point {pt(D)} is blocked"); said(f"halved, is {w(len(V))}")
said(f"{w(len(V))} minus {w(vb)} leaves"); said(f"{w(vs)} paths!")
# the scenes: grids, red dots and every drawn path
import re
SRC = open(HERE + "/Composition.tsx").read()
grids = {g: (int(a), int(b)) for g, a, b in re.findall(r"const (G\w): G = \{.*?nx: (\d), ny: (\d) \}", SRC)}
assert grids == {**dict.fromkeys(("GM", "GQ", "GP", "GL", "GS"), END), "GW": (5, 2), "GV": (5, 2)}
assert "const DOT: Pt = [2, 1];" in SRC and "const DOT2: Pt = [3, 1];" in SRC
drawn = re.findall(r"(?:Pt\[\] = |pts=\{|wk\(|path=\{)(\[\[\d, \d\](?:, \[\d, \d\]){2,}\])", SRC)
drawn = [json.loads(d) for d in drawn if d != "[[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [0, 2], [0, 3]]" and d.startswith("[[0, 0]")]
hits = []
for d in drawn:
    pts = [tuple(d[0])]
    for a, b in zip(d, d[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]
        assert (dx > 0) != (dy > 0) and min(dx, dy) == 0, d          # only right or up, one direction per leg
        pts += [(a[0] + (dx > 0) * k, a[1] + (dy > 0) * k) for k in range(1, dx + dy + 1)]
    assert pts in paths(*pts[-1]), d
    hits.append((pts[-1], DOT in pts))
assert sorted(hits) == sorted([(END, False)] * 2 + [(DOT, True)] * 4 + [(END, True), ((3, 3), False)]), hits   # safe walk + thumb; ruined + 3 starts; trap E; trap D
print("all checks pass:", len(safe), "variant", vs)
