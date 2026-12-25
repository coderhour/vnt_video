"""Routes on a 5 by 4 street grid around an L-shaped building of three blocks.
The street map is read from the bank figure (every <line> = one block). Run: python3 verify.py"""
import json, os, re
from itertools import combinations, permutations
from math import comb

BANK, QID = "amc_practice_amc8_counting_template", "c1-476"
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

E = streets(FIG, 50); A, B, IN = (0, 0), (5, 4), (2, 2)
FULL = grid(5, 4)
assert E <= FULL and FULL - E == {((1, 2), IN), ((2, 1), IN)}                  # just two streets are missing, both INTO the inner corner
R = walks(E, A, B); ANS = len(R)
assert ANS == CH[Q["correct_index"]] == 66 and Q["correct_index"] == 2
F = walks(FULL, A, B)
assert len(F) == 126 == comb(9, 4) == 9 * 8 * 7 * 6 // 24 and 9 * 8 * 7 * 6 == 3024 and len(list(permutations(range(4)))) == 24
says("sol1", 3024 // 1000, "thousand " + w(3024 % 1000)); says("sol1", "that's", len(F))
i, o = len(walks(FULL, A, IN)), len(walks(FULL, IN, B))
assert (i, o) == (6, 10) == (4 * 3 // 2, 5 * 4 // 2) and i * o == sum(IN in r for r in F) == 60 and len(F) - i * o == ANS
says("sol1", 4 * 3, "each pair twice", i, "ways in"); says("sol1", 5 * 4 // 2, "ways out"); says("sol1", i * o, len(F))
T = table(E, 5, 4)
assert T[0] == [1] * 6 and all(r[0] == 1 for r in T) and T[2][2] == 0
for y in range(1, 5):
    for x in range(1, 6): assert T[y][x] == (0 if (x, y) == IN else T[y][x - 1] + T[y - 1][x])
says("sol2", "second row", T[1]); says("sol2", "third row", T[2][:2], T[2][2], ", ".join(map(w, T[2][3:5])).replace(", ", ", ") + " and " + w(T[2][5]))
says("sol2", "fourth row", T[3]); says("sol2", "top row", T[4][:5], w(T[4][4]) + " plus " + w(T[3][5]))
# traps
assert CH[4] == len(F) and CH[1] == i * o and CH[3] == len(F) - 3 * o and CH[0] == i * i
assert len(set(permutations("RRUU"))) == 6 and len(set(permutations("RRRUU"))) == 10
says("traps", w(3) + " times " + w(o)); says("traps", w(6) + " different orders")
# variant: 4 by 4, L around (3, 2) with its lower-left block open: the two streets OUT of (3, 2) are gone
G = grid(4, 4); P = (3, 2); V = G - {(P, (4, 2)), (P, (3, 3))}
VA = len(walks(V, A, (4, 4))); vf = len(walks(G, A, (4, 4))); vi, vo = len(walks(G, A, P)), len(walks(G, P, (4, 4)))
assert VA == 40 and vf == 70 == 8 * 7 * 6 * 5 // 24 and (vi, vo) == (10, 3) and vf - vi * vo == VA
assert len(walks(V, A, P)) == 10 and not walks(V, P, (4, 4))                   # reachable, but a dead end
says("variant-answer", vi, "ways in", vo, "ways out"); says("variant-answer", vi * vo, vf)
hidden(ANS, "sol1"); hidden(VA, "variant-answer")
print("ok", ANS, VA, T)
