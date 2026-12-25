"""Routes around a 2 by 2 park in the middle of a 4 by 4 street grid.
The street map is read from the bank figure (every <line> = one block). Run: python3 verify.py"""
import json, os, re
from itertools import combinations, permutations
from math import comb

BANK, QID = "amc_practice_amc8_counting_template", "c1-466"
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

E = streets(FIG, 50); A, B, MID = (0, 0), (4, 4), (2, 2)
FULL = grid(4, 4)
assert FULL - E == {e for e in FULL if MID in e} and E <= FULL                 # only the 4 streets inside the park are missing
R = walks(E, A, B); ANS = len(R)
assert ANS == CH[Q["correct_index"]] == 34 and Q["correct_index"] == 0
assert all(len(r) - 1 == 8 for r in R); says("asked", 8, "four rights and four ups")
# solution 1: corner numbers, each = left + below over open streets
T = table(E, 4, 4)
for y in range(5):
    for x in range(5):
        if (x, y) != A: assert T[y][x] == sum(T[p[1]][p[0]] for p, q in E if q == (x, y))
assert T[0] == [1] * 5 and all(r[0] == 1 for r in T) and T[2][2] == 0
says("sol1", "second row", T[1]); says("sol1", "third row", T[2][:3], "only the " + w(T[1][3]) + " from below", w(T[2][3]) + " plus " + w(T[1][4]) + " is " + w(T[2][4]))
says("sol1", "fourth row", T[3]); says("sol1", "top row", T[4][:4], w(T[4][3]) + " plus " + w(T[3][4]))
# solution 2: the corner reached after four steps
half = {}
for r in R: half[r[4]] = half.get(r[4], 0) + 1
assert sorted(half.items()) == [((0, 4), 1), ((1, 3), 16), ((3, 1), 16), ((4, 0), 1)]
assert len({r[4] for r in walks(FULL, A, B)}) == 5
assert len(walks(E, A, (1, 3))) == len(walks(E, (1, 3), B)) == 4
says("sol2", " plus ".join(w(v) for _, v in sorted(half.items())) + " is " + w(ANS))
# traps
F = walks(FULL, A, B); thru = [r for r in F if MID in r]
assert len(F) == CH[4] == 70 and len(thru) == CH[1] == 36 == ANS + 2 and len(F) - len(thru) == ANS
ways_in = len(walks(FULL, A, MID)); assert ways_in == len(walks(FULL, MID, B)) == 6 and len(F) - ways_in == CH[3]
straight = [r for r in thru if (r[3][0], r[5][0]) == (2, 2) or (r[3][1], r[5][1]) == (2, 2)]
assert T[1][2] + T[2][1] == ways_in == 6 and T[1][2] == 3
assert len(straight) == 18 and len(F) - len(straight) == CH[2]; says("traps", len(straight))
# variant: 4 by 3, park on x 2-4, y 0-2 (middle corner (3, 1))
G = grid(4, 3); V = {e for e in G if (3, 1) not in e}; VT = table(V, 4, 3); VA = VT[3][4]
assert VA == 23 == len(walks(V, A, (4, 3))) == len(walks(G, A, (4, 3))) - 4 * 3 and VT[0] == [1] * 5
says("variant-answer", "second row", VT[1]); says("variant-answer", "third row", VT[2])
says("variant-answer", "top row", VT[3][:4], w(VT[3][3]) + " plus " + w(VT[2][4]))
hidden(ANS, "sol1"); hidden(VA, "variant-answer")
print("ok", ANS, VA, T, VT)
