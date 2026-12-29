"""Routes on a 3 by 3 street grid with one diagonal street across the middle block.
The street map is read from the bank figure (every <line> = one block). Run: python3 verify.py"""
import json, os, re
from itertools import combinations, permutations
from math import comb

BANK, QID = "amc_practice_amc8_counting_template", "c1-470"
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

E = streets(FIG, 50); A, B = (0, 0), (3, 3); D = ((1, 1), (2, 2)); G = grid(3, 3)
assert E == G | {D}
R = walks(E, A, B); ANS = len(R)
assert ANS == CH[Q["correct_index"]] == 24 and Q["correct_index"] == 2
use = [r for r in R if D in zip(r, r[1:])]; skip = [r for r in R if r not in use]
assert len(skip) == 20 == 6 * 5 * 4 // 6 == comb(6, 3) and 6 * 5 * 4 == 120 and len(use) == 4
i, o = len(walks(E, A, D[0])), len(walks(E, D[1], B))
assert i == o == 2 and i * o == len(use)
says("sol1", 120); says("sol1", "divide by six", len(skip), "routes"); says("sol1", i, "times " + w(o) + " is " + w(len(use))); says("sol1", "add twenty and four")
T = table(E, 3, 3)
for y in (1, 2, 3):
    for x in (1, 2, 3): assert T[y][x] == T[y][x - 1] + T[y - 1][x] + (T[1][1] if (x, y) == D[1] else 0)
assert T[0] == [1] * 4 and all(r[0] == 1 for r in T)
says("sol2", "second row", T[1]); says("sol2", "third row", T[2][:2]); says("sol2", f"{w(T[2][1])} plus {w(T[1][2])} plus {w(T[1][1])} is {w(T[2][2])}")
says("sol2", f"{w(T[2][2])} plus {w(T[1][3])} is {w(T[2][3])}"); says("sol2", "top row", T[3][:3], f"{w(T[3][2])} plus {w(T[2][3])} is {w(T[3][3])}")
# traps
n = len(use); assert CH == [20, 20 + 1, 20 + n, 20 + 6, 20 + 2 * n]
# variant: 4 by 3, diagonal (2, 1) -> (3, 2)
H = grid(4, 3); d = ((2, 1), (3, 2)); V = H | {d}; VA = len(walks(V, A, (4, 3))); vs = len(walks(H, A, (4, 3)))
vi, vo = len(walks(H, A, d[0])), len(walks(H, d[1], (4, 3)))
assert VA == 41 and vs == 35 == 7 * 6 * 5 // 6 and (vi, vo) == (3, 2) and vs + vi * vo == VA
says("variant-answer", vs); says("variant-answer", vi, "ways in"); says("variant-answer", f"{w(vi)} times {w(vo)} is {w(vi * vo)}", f"{w(vs)} plus {w(vi * vo)} is")
dx, dy = 4 - d[1][0], 3 - d[1][1]; assert (dx, dy) == (1, 1) == (3 - D[1][0], 3 - D[1][1])
says("variant-answer", f"ends {w(dx)} left and {w(dy)} down from B", w(vo) + " ways to finish")
says("sol1", "one left and one down from B"); says("variant", f"starts {w(d[0][0])} rights and {w(d[0][1])} up from A")
hidden(ANS, "sol1"); hidden(VA, "variant-answer")
# the scenes: diagonals on the right corners, every drawn route a real walk (right, up or along the diagonal)
S = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
def const(name): return re.search(rf"const {name}\b[^=]*= (.*);", S).group(1)
assert tuple(map(tuple, json.loads(const("DIAG")))) == D and tuple(map(tuple, json.loads(const("VDIAG")))) == d
def path(r, p=(0, 0)):
    out = [p]
    for c in r: p = (p[0] + (c in "RD"), p[1] + (c in "UD")); out.append(p)
    return out
names = lambda n: re.findall(r"'([RUD]+)'", const(n))
assert path(names("SKIP")[0]) in skip and path(names("TAKE")[0]) in use and path(re.search(r"const ROUTE = '(\w+)'", S).group(1)) in use
assert sorted(map(path, names("MINIS"))) == sorted(use) and sorted(map(path, names("VA"))) == sorted(walks(H, A, d[0]))
assert all(sorted([path("RU", e), path("UR", e)]) == sorted(walks(g, e, b)) for g, e, b in ((G, D[1], B), (H, d[1], (4, 3))))
for a, b in re.findall(r"StreetArrow m=\{m\} a=\{(\[\d, \d\])\} b=\{(\[\d, \d\])\}", S): assert (tuple(json.loads(a)), tuple(json.loads(b))) in E
print("ok", ANS, VA, T)
