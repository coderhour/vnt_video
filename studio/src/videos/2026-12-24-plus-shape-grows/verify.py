"""Verify amc_practice_amc8_geometry_template:c1-224: grow a unit square by filling side neighbours; perimeter after 6 minutes."""

import json, os
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    n = int(n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    return _1[n // 100] + " hundred" + (" " + say(n % 100) if n % 100 else "")
SC = {s["id"]: " ".join(s["lines"]) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
def spoken(scene, phrase):  # the narration really says this derived phrase
    assert phrase.lower() in SC[scene].lower(), (scene, phrase)
BEFORE = " ".join(SC[k] for k in ("intro", "asked", "try1")).lower()

N4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]
nb = lambda c: [(c[0] + a, c[1] + b) for a, b in N4]
per = lambda s: sum(q not in s for c in s for q in nb(c))
def grow(s): return s | {q for c in s for q in nb(c)}
def run(s, t):
    H = [s]
    for _ in range(t): H.append(grow(H[-1]))
    return H
CH, IDX = [24, 48, 52, 56, 85], 2
H = run({(0, 0)}, 6); P = [per(s) for s in H]; A = [len(s) for s in H]
assert P[6] == 52 == CH[IDX] and P == [4 + 8 * t for t in range(7)]
assert A[:3] == [1, 5, 13] and P[1] == 12
# solution 1: every minute 4 tips (cover 1 edge, show 3), the rest are notch squares (cover 2, show 2); new squares share no side
def step(old, new):
    add = new - old
    assert not any(q in add for c in add for q in nb(c))
    k = {}
    for c in add:
        cov = sum(q in old for q in nb(c)); k.setdefault(cov, []).append(c)
        assert sum(q not in new for q in nb(c)) == 4 - cov
    return k
for t in range(6):
    k = step(H[t], H[t + 1])
    assert set(k) <= {1, 2} and sorted(k[1]) == sorted([(t + 1, 0), (-t - 1, 0), (0, t + 1), (0, -t - 1)])
    assert len(k.get(2, [])) == 4 * t and 4 * (3 - 1) == 8 == P[t + 1] - P[t]
# solution 2: rows and columns are unbroken strips
def strips(s):
    n = 0
    out = []
    for ax in (0, 1):
        L = {c[ax] for c in s}; out.append(len(L))
        for r in L:
            v = sorted(c[1 - ax] for c in s if c[ax] == r); assert v[-1] - v[0] + 1 == len(v)
    return out  # [columns, rows]
assert strips(H[6]) == [13, 13] and 1 + 2 * 6 == 13 and 2 * (13 + 13) == 52
assert all(strips(H[t]) == [2 * t + 1] * 2 for t in range(7))
# traps
assert 6 * 8 == 48 == CH[1] and 7 * 8 == 8 + 6 * 8 == 56 == CH[3]
assert A[6] == 85 == CH[4] and A[6] - A[5] == 24 == CH[0]
# variant: domino start, 10 minutes
G = run({(0, 0), (1, 0)}, 10); W = [per(s) for s in G]
assert W[0] == 6 and W[10] == 86 == 6 + 10 * 8 and all(b - a == 8 for a, b in zip(W, W[1:]))
assert strips(G[0]) == [2, 1] and strips(G[10]) == [22, 21] and 2 * (22 + 21) == 86
assert all(sum(strips(b)) - sum(strips(a)) == 4 for a, b in zip(G, G[1:]))  # four more strips a minute = 8 edges
assert all(H[t] == {(x, y) for x in range(-t, t + 1) for y in range(-t, t + 1) if abs(x) + abs(y) <= t} for t in range(7))  # always a diamond
# the narration says the derived numbers
spoken("question", ", ".join(map(say, CH[:4])) + ", or " + say(CH[4]))
spoken("asked", f"made of {say(A[1])} squares"); spoken("asked", f"diamond of {say(A[2])}")
spoken("sol1-tips", f"four plus eight is {say(P[1])}"); spoken("sol1-answer", say(P[6]) + " units"); spoken("sol2", f"{say(26)} strips"); spoken("sol2", say(P[6]) + " again")
spoken("variant-answer", f"{say(21)} rows and {say(22)} columns"); spoken("variant-answer", f"{say(43)} strips"); spoken("variant-answer", say(W[10]) + " units")
for w in (say(52), "eight"): assert w not in BEFORE
assert say(W[10]) not in (SC["variant"] + SC["try2"]).lower()
print("perimeters", P, "areas", A, "| variant", W[10], "| OK")
