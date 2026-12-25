"""Lily: +4, x3, -1 in some order, ends at 50. How many starts?"""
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
def starts(ops, end):
    "order (step names, first to last) -> values met going backward, last one = the start"
    out = {}
    for o in itertools.permutations(ops):
        x, path = F(end), []
        for k, n in reversed(o): x = x - n if k == "+" else x / n; path.append(x)
        y = x
        for k, n in o: y = y + n if k == "+" else y * n
        assert y == end
        out[o] = path
    return out
A, M, S = ("+", 4), ("*", 3), ("+", -1)
P = starts([A, M, S], 50); st = {o: p[-1] for o, p in P.items()}
ch, ci = bank("arithmetic", "c1-976"); D = sorted(set(st.values()))
assert int(ch[ci]) == len(D) == 4 and ci == 3 and len(P) == 6
assert D == [13, F(41, 3), F(47, 3), F(49, 3)]
says("question", 2, 4, 3, 1); says("question", 3, 50); says("question", 4, *map(int, ch)); says("sol1-undo", 0, 3, 2, 1, 6)
assert st[M, A, S] == st[M, S, A] == F(47, 3) and 50 + 1 - 4 == 47
assert st[A, S, M] == st[S, A, M] == F(41, 3) == F(50, 3) + 1 - 4 == F(50, 3) - F(9, 3)
says("sol1-ends", 0, 50, 1, 4, 47); says("sol1-ends", 1, 3, 47, 3); says("sol1-ends", 2, 50, 3); says("sol1-ends", 3, 1, 4, 3, 9, 3, 41, 3)
assert P[A, M, S] == [51, 17, 13]; says("sol1-middle", 1, 50, *map(int, P[A, M, S]))
assert P[S, M, A] == [46, F(46, 3), F(49, 3)]; says("sol1-middle", 2, 46, 46, 3, 1, 49, 3)
says("sol1-middle", 4, 13, 39, 3, 3, *[int(3 * x) for x in D]); says("sol1-middle", 5, len(D))
ex = {(a, s): a - s for a in (12, 4) for s in (3, 1)}
assert len(set(ex.values())) == 4 and sorted(F(50 - e, 3) for e in ex.values()) == D
for o, x in st.items():                                       # every order really is 3 x start + its extra = 50
    b = o.index(M); assert 3 * x + ex[12 if o.index(A) < b else 4, 3 if o.index(S) < b else 1] == 50
says("sol2", 1, 4 * 3, 4); says("sol2", 2, 3, 1); says("sol2", 3, 3, 50)
says("sol2", 4, 12, 3, ex[12, 3], 12, 1, ex[12, 1]); says("sol2", 5, 4, 3, ex[4, 3], 4, 1, ex[4, 1])
# traps
rep = [x for x in D if list(st.values()).count(x) == 2]; assert len(rep) == 2 and len(P) - 2 == 4
assert len({o.index(M) for o in P}) == 3 and len({x for o, x in st.items() if o.index(M) == 1}) == 2
assert len({x for o, x in st.items() if o.index(M) != 1}) == 2
assert [x for x in D if x.denominator == 1] == [13]
# variant
a, d, s = ("+", 6), ("*", 2), ("+", -6)
V = starts([a, d, s], 40); assert {p[-1] for p in V.values()} == {20, 17, 23}
assert all(p[-1] == 20 for o, p in V.items() if o.index(d) != 1)
says("variant-answer", 0, 40, 20); says("variant-answer", 1, *map(int, V[a, d, s])); says("variant-answer", 2, *map(int, V[s, d, a]))
says("variant-answer", 3, 20, 17, 23); says("variant-answer", 4, 3)
print("ok", [str(x) for x in D], 3)
