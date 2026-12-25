"""Four teams, 7/6/3/1 points: which game was tied?"""
import json, os, itertools
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(HERE + "/narration.json"))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def bank(b, q):
    j = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{b}_template.json"))
    x = next(x for x in (j if isinstance(j, list) else j["questions"]) if x["id"] == q)
    return [c.strip("\\()") for c in x["choices"]], x["correct_index"]
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def says(scene, i, *parts):
    "the derived numbers / words are spoken in this order in that line"
    t, p = SC[scene][i].lower(), 0
    for x in parts:
        x = w(x) if isinstance(x, int) else x.lower()
        k = t.find(x, p); assert k >= 0, (scene, i, x, t); p = k + len(x)
G = list(itertools.combinations(range(4), 2))
def seasons(target=None):
    for out in itertools.product(range(3), repeat=6):
        p = [0] * 4; rec = [[0, 0, 0] for _ in range(4)]
        for (a, b), o in zip(G, out):
            if o == 2: p[a] += 1; p[b] += 1; rec[a][1] += 1; rec[b][1] += 1
            else:
                x, y = ((a, b), (b, a))[o]; p[x] += 3; rec[x][0] += 1; rec[y][2] += 1
        if target is None or p == target: yield p, rec, out
H = ["Hawks", "Owls", "Jays", "Crows"]; P = [7, 6, 3, 1]
sol = list(seasons(P)); assert len(sol) == 1                  # the season is forced
_, rec, out = sol[0]; tied = [G[i] for i, o in enumerate(out) if o == 2]
ch, ci = bank("mock_test", "c2-780")
assert len(tied) == 1 and ch[ci] == " vs ".join(H[i] for i in tied[0]) == "Hawks vs Crows" and ci == 2
says("question", 3, *[x for h, p in zip(H, P) for x in (h, p)])
says("question", 5, *[x for c in ch[:3] for x in c.split(" vs ")]); says("question", 6, *[x for c in ch[3:] for x in c.split(" vs ")])
says("sol1-total", 1, 4, 3, 12, 2, 6); says("sol1-total", 3, 6, 6, 3, 18); says("sol1-total", 4, *P, sum(P)); assert 18 - sum(P) == 1
assert all(sum(p) == 18 - o.count(2) for p, _, o in seasons())
notie = sorted({r[0] * 3 for p, rr, _ in seasons() for r in rr if r[1] == 0}); says("sol1-teams", 0, *notie)
assert [x in notie for x in P] == [False, True, True, False]
says("sol1-teams", 4, "Hawks", "Crows")
# the check season, as spoken
win = {(G[i][o], G[i][1 - o]) for i, o in enumerate(out) if o != 2}
assert win == {(0, 1), (0, 2), (1, 2), (1, 3), (2, 3)}
# records by team alone (3 games)
R = lambda pts, n=3: [(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a) if 3 * a + b == pts]
assert R(7) == [(2, 1, 0)] and R(6) == [(2, 0, 1)] and sorted(R(3)) == [(0, 3, 0), (1, 0, 2)] and R(1) == [(0, 1, 2)] and 3 + 1 + 1 == 5
# traps
assert R(6 - 1, 2) == [] and 3 + 3 == 6 and 3 + 1 == 4       # Owls after a tie: 5 from 2 games impossible
assert sorted(H[i] for i in range(4) if P[i] in notie) == ["Jays", "Owls"] and 7 not in notie
assert set(ch) - {ch[ci]} == {"Hawks vs Owls", "Hawks vs Jays", "Owls vs Jays", "Jays vs Crows"}
says("traps", 1, 6 - 1, 2, 3 + 3, 3 + 1)
assert (1, 2) in G   # three Jays ties include the Owls
# variant
VT = ["Foxes", "Bears", "Wolves", "Lions"]; VP = [4, 3, 9, 1]
vs = list(seasons(VP)); assert len(vs) == 1
o = vs[0][2]; vt = [G[i] for i, x in enumerate(o) if x == 2]; assert vt == [(0, 3)]
says("variant", 0, "Foxes", 4, "Bears", 3); says("variant", 1, "Wolves", 9, "Lions", 1)
says("variant-answer", 0, *VP, sum(VP), 18); says("variant-answer", 3, *[VT[i] for i in vt[0]])
assert {(G[i][x], G[i][1 - x]) for i, x in enumerate(o) if x != 2} == {(2, 0), (2, 1), (2, 3), (0, 1), (1, 3)}
print("ok", ch[ci], [VT[i] for i in vt[0]])
