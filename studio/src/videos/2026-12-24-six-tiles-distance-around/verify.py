"""Six unit squares joined edge to edge: how many different perimeters? (geometry c1-217)"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(HERE + '/narration.json'))
CAP = {}   # scene id -> digit captions joined, to compare with computed lists
for s in N['scenes']:
    CAP[s['id']] = ' '.join(N['captions'].get(t) or tts.caption(t, True) for t in s['lines'])
def has(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
def nb(c): x, y = c; return ((x+1, y), (x-1, y), (x, y+1), (x, y-1))
def norm(S):
    mx = min(x for x, _ in S); my = min(y for _, y in S)
    return frozenset((x-mx, y-my) for x, y in S)
def grow(L): return {norm(S | {n}) for S in L for c in S for n in nb(c) if n not in S}
def shared(S): return sum((x+1, y) in S for x, y in S) + sum((x, y+1) in S for x, y in S)
def per(S): return sum(n not in S for c in S for n in nb(c))
def rc(S): return len({x for x, _ in S}) + len({y for _, y in S})
P = {1: {frozenset({(0, 0)})}}
for n in range(2, 9): P[n] = grow(P[n-1])
assert [len(P[n]) for n in range(1, 9)] == [1, 2, 6, 19, 63, 216, 760, 2725]   # fixed polyominoes
vals = {n: sorted({per(S) for S in P[n]}) for n in P}
choices = [2, 3, 4, 5, 6]
assert vals[6] == [10, 12, 14] and len(vals[6]) == choices[1]
for n in P:
    for S in P[n]:
        assert per(S) == 4*n - 2*shared(S) and per(S) % 2 == 0 and per(S) >= 2*rc(S)
assert sorted({shared(S) for S in P[6]}) == [5, 6, 7]
# no holes with six squares (so "around the outside" = perimeter)
def holes(S):
    X = range(-1, 8); out = {(-1, -1)}; st = [(-1, -1)]
    while st:
        for m in nb(st.pop()):
            if m[0] in X and m[1] in X and m not in S and m not in out: out.add(m); st.append(m)
    return 81 - len(out) - len(S)
assert not any(holes(S) for S in P[6])
row = frozenset((i, 0) for i in range(6)); block = frozenset((i, j) for i in range(3) for j in range(2))
tail = frozenset({(0, 0), (1, 0), (0, 1), (1, 1), (2, 0), (3, 0)})
assert [(shared(S), per(S)) for S in (row, block, tail)] == [(5, 14), (7, 10), (6, 12)]
assert sum((x+1, y) in block for x, y in block) == 4 and sum((x, y+1) in block for x, y in block) == 3
# rows + columns = 4 holds at most 4 squares; = 5 at most 6
assert max(w*(4-w) for w in range(1, 4)) == 4 and max(w*(5-w) for w in range(1, 5)) == 6
assert sorted({tuple(sorted((w, 4-w))) for w in range(1, 4)}) == [(1, 3), (2, 2)]
assert 4 + 5*2 == 14
# a new square adds at most two
assert all(per(S | {n}) - per(S) in (2, 0, -2, -4) for S in P[5] for c in S for n in nb(c) if n not in S)
# traps
assert len({per(row), per(block)}) == 2                                              # A
one_corner = {per(S) + 4 for S in P[5]}                                             # C: 6th square touches at a corner only
assert len(set(vals[6]) | one_corner) == 4 and max(one_corner) == 16
assert len(range(min(vals[6]), max(vals[6]) + 1)) == 5                              # D
allv = sorted({v for n in range(1, 7) for v in vals[n]})
assert allv == [4, 6, 8, 10, 12, 14] and len(allv) == 6                             # E
assert [v for v in allv if v not in vals[6]] == [4, 6, 8]
has('traps', '4, 6, and 8', 'perimeter of 16')
# variant: eight squares
assert vals[8] == [12, 14, 16, 18] and len(vals[8]) == 4
r8 = frozenset((i, 0) for i in range(8)); b8 = frozenset((i, j) for i in range(4) for j in range(2))
assert (shared(r8), per(r8), rc(b8), per(b8)) == (7, 18, 6, 12) and 8*4 == 32
assert min(rc(S) for S in P[8]) == 6
def tailed(w, h, t): return frozenset({(i, j) for i in range(w) for j in range(h)} | {(w + k, 0) for k in range(t)})
assert [(len(S), per(S)) for S in (tailed(3, 2, 2), tailed(2, 2, 4))] == [(8, 14), (8, 16)]
assert tailed(2, 2, 2) == tail and shared(tailed(2, 2, 0)) == 4 and shared(tail) - 4 == 2
has('variant-answer', '32 minus 14 is 18', '14 and 16')
has('sol1-answer', '14, 12, or 10')
print('OK: answer 3 (choice B), variant 4')
