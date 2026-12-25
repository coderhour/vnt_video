"""Shortest routes on a 4 by 4 street grid that miss both corners marked X.
The street map is read from the bank figure (every <line> = one block). Run: python3 verify.py"""
import json, os, re
from itertools import combinations, permutations
from math import comb

BANK, QID = "amc_practice_amc8_mock_test_template", "c2-263"
def find(o):
    if isinstance(o, dict):
        if o.get("id") == QID and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
Q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/" + BANK + ".json")))
CH = [int(re.sub(r"\D", "", c)) for c in Q["choices"]]
FIG = Q["figure"]

def streets(svg, unit):
    """Directed one-block streets (right / up / diagonal up-right), corner A = (0, 0)."""
    L = [tuple(map(float, m)) for m in re.findall(r'<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"', svg)]
    L = [l for l in L if max(abs(l[0] - l[2]), abs(l[1] - l[3])) >= unit]      # skip the small X marks
    x0, y0 = min(min(l[0], l[2]) for l in L), max(max(l[1], l[3]) for l in L)
    E = set()
    for a, b, c, d in L:
        p, q = sorted([(round((a - x0) / unit), round((y0 - b) / unit)), (round((c - x0) / unit), round((y0 - d) / unit))])
        n = max(q[0] - p[0], q[1] - p[1]); s = ((q[0] - p[0]) // n, (q[1] - p[1]) // n)
        assert s in ((1, 0), (0, 1), (1, 1))
        for i in range(n): E.add(((p[0] + i * s[0], p[1] + i * s[1]), (p[0] + (i + 1) * s[0], p[1] + (i + 1) * s[1])))
    return E
def grid(w, h):
    return {((x, y), (x + 1, y)) for x in range(w) for y in range(h + 1)} | {((x, y), (x, y + 1)) for x in range(w + 1) for y in range(h)}
def walks(E, a, b):
    """Every route a -> b as a list of corners, by exhaustive search."""
    if a == b: return [[a]]
    return [[a] + r for p, q in E if p == a and q[0] <= b[0] and q[1] <= b[1] for r in walks(E, q, b)]
def table(E, w, h):
    return [[len(walks(E, (0, 0), (x, y))) for x in range(w + 1)] for y in range(h + 1)]

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = ". . twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SPOKEN = [(s["id"], l) for s in N["scenes"] for l in s["lines"]]
def says(scene, *parts):
    """A line of that scene contains all these pieces, built from computed numbers (ints become words, lists become 'a, b, c')."""
    P = [w(p) if isinstance(p, int) else ", ".join(map(w, p)) if isinstance(p, list) else p for p in parts]
    assert any(i == scene and all(p.lower() in l.lower() for p in P) for i, l in SPOKEN), (scene, P)
says("question", CH[0], CH[1], CH[2], CH[3], CH[4])
def hidden(n, first):
    """The answer is not spoken after the choices were read and before scene `first`'s reveal line."""
    seen = [(i, l) for i, l in SPOKEN if i not in ("intro", "question")]
    k = next(j for j, (i, l) in enumerate(seen) if i == first and re.search(r"\b" + w(n) + r"\b", l.lower()))
    assert seen[k][1].split()[0].lower() == w(n) and not any(re.search(r"\b" + w(n) + r"\b(?!-)", l.lower()) for _, l in seen[:k]), seen[k]

E = streets(FIG, 40); A, B = (0, 0), (4, 4)
assert E == grid(4, 4)
X1, X2 = sorted(((round((float(x) - 40) / 40)), round((200 - float(y)) / 40)) for x, y in re.findall(r'<circle cx="(\d+)" cy="(\d+)" r="11"', FIG))
assert (X1, X2) == ((1, 1), (3, 3))
def count(w_, h_, x1, x2):
    F = walks(grid(w_, h_), (0, 0), (w_, h_)); s = lambda f: sum(map(f, F))
    return F, len(F), s(lambda r: x1 in r), s(lambda r: x2 in r), s(lambda r: x1 in r and x2 in r), [r for r in F if x1 not in r and x2 not in r]
F, tot, lo, up, both, OK = count(4, 4, X1, X2); ANS = len(OK)
assert ANS == CH[Q["correct_index"]] == 14 and Q["correct_index"] == 1
assert tot == 70 == 8 * 7 * 6 * 5 // 24 and lo == up == 40 and both == 24 and tot - lo - up + both == ANS and tot - lo - up < 0
G = grid(4, 4)
a, b, c, d = len(walks(G, A, X1)), len(walks(G, X1, B)), len(walks(G, X1, X2)), len(walks(G, X2, B))
assert (a, b, c, d) == (2, 20, 6, 2) and b == 6 * 5 * 4 // 6 and a * b == lo and a * c * d == both
says("sol1", tot, "routes"); assert c == 4 * 3 // 2; says("sol1", "two rights and two ups", w(c) + " ways"); says("sol1", w(a) + " ways to the lower", w(c) + " ways between", w(d) + " ways on")
says("sol1", a, "times", b, "is", lo); says("sol1", f"{w(a)} times {w(c)} times {w(d)} is {w(both)}")
says("sol1", f"{w(tot)} minus {w(lo)} minus {w(up)} plus {w(both)}")
# solution 2: by first two and last two steps
def ends(r): return (r[2], r[-3])
from collections import Counter
C = Counter(ends(r) for r in OK)
says("sol1", 24, "different orders"); assert len(list(permutations(range(4)))) == 24
assert C == {((2, 0), (2, 4)): 1, ((2, 0), (4, 2)): 6, ((0, 2), (4, 2)): 1, ((0, 2), (2, 4)): 6}
assert ANS == 7 + 7                                                           # (2, 4) = ends with two rights, (4, 2) = ends with two ups
# traps
assert CH[2] == both and CH[3] == tot - lo and CH[4] == tot - both
edge = [r for r in OK if (4, 0) in r or (0, 4) in r]
assert len(edge) == 2 and ANS - len(edge) == CH[0] == 12
# variant: 4 by 3, X at (1, 1) and (3, 2)
_, vt, vl, vu, vb, vok = count(4, 3, (1, 1), (3, 2)); VA = len(vok); H = grid(4, 3)
assert (vt, vl, vu, vb, VA) == (35, 20, 20, 12, 7) and vt == 7 * 6 * 5 // 6
assert len(walks(H, A, (1, 1))) == 2 and len(walks(H, (1, 1), (4, 3))) == 10 and len(walks(H, (1, 1), (3, 2))) == 3
says("variant-answer", f"{w(vt)} minus {w(vl)} minus {w(vu)} plus {w(vb)}"); says("variant-answer", 10, "ways on to B")
hidden(ANS, "sol1")
v = [l for i, l in SPOKEN if i == "variant-answer"]
assert v[-1].startswith("Seven") and not any("seven routes" in l.lower() for l in v[:-1])   # "seven times six times five" is a factor, not the answer
print("ok", ANS, VA, C)
