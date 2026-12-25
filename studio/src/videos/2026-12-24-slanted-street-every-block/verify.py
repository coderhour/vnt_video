"""Routes on a 3 by 2 street grid with a diagonal street in every block.
The street map is read from the bank figure (every <line> = one block). Run: python3 verify.py"""
import json, os, re
from itertools import combinations, permutations
from math import comb

BANK, QID = "amc_practice_amc8_counting_template", "c1-473"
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

E = streets(FIG, 50); A, B = (0, 0), (3, 2)
def diag(w, h): return grid(w, h) | {((x, y), (x + 1, y + 1)) for x in range(w) for y in range(h)}
assert E == diag(3, 2) and len(E - grid(3, 2)) == 6
R = walks(E, A, B); ANS = len(R)
assert ANS == CH[Q["correct_index"]] == 25 and Q["correct_index"] == 3
T = table(E, 3, 2)
assert T[0] == [1] * 4 and all(r[0] == 1 for r in T) and T[1] == [1, 3, 5, 7] and T[2] == [1, 5, 13, 25]
def three(t, x, y): return t[y][x - 1], t[y - 1][x], t[y - 1][x - 1]             # left, below, diagonal
for y in (1, 2):
    for x in (1, 2, 3): assert T[y][x] == sum(three(T, x, y))
def plus(t): return " plus ".join(map(w, t))
says("sol1", plus(three(T, 1, 1)) + " is " + w(T[1][1]))
l, b, d = three(T, 2, 1); says("sol1", f"has {w(l)} on its left, {w(b)} below, and {w(d)} down the diagonal", "makes " + w(T[1][2]))
says("sol1", plus(three(T, 3, 1)) + " is " + w(T[1][3])); says("sol1", plus(three(T, 1, 2)) + " is " + w(T[2][1]))
def lbd(t, x, y): return "{} on the left, {} below, {} on the diagonal".format(*map(w, three(t, x, y)))
says("sol1", lbd(T, 2, 2), T[2][2]); says("sol1", "at B", lbd(T, 3, 2))
# solution 2: by number of diagonals
def nd(r): return sum(q[0] - p[0] == 1 == q[1] - p[1] for p, q in zip(r, r[1:]))
by = [sum(nd(r) == k for r in R) for k in range(4)]
assert by == [10, 12, 3, 0] and by[0] == 5 * 4 // 2 and by[1] == 4 * 3
assert all(len(r) - 1 == 5 - nd(r) for r in R)
says("sol2", plus(by[:3]) + " is " + w(ANS))
# traps
assert CH[0] == by[0] and CH[2] == by[0] + by[1] and CH[1] == by[0] + 6 and CH[4] == ANS + 1
per = {e: sum(e in list(zip(r, r[1:])) for r in R) for e in E - grid(3, 2)}
assert per[(0, 0), (1, 1)] == 5; says("traps", "from A", 5, "routes")
# variant: 3 by 3
VT = table(diag(3, 3), 3, 3); VA = VT[3][3]
assert VA == 63 and VT[:3] == T and VT[3] == [1, 7, 25, 63]
says("variant-answer", plus(three(VT, 1, 3)) + " is " + w(VT[3][1])); says("variant-answer", lbd(VT, 2, 3), VT[3][2]); says("variant-answer", "at B", lbd(VT, 3, 3))
hidden(ANS, "sol1"); hidden(VA, "variant-answer")
print("ok", ANS, VA, VT, by, per)
