"""Verify 2026-12-24-two-cuts-folded-square (amc_practice_amc8_geometry_template:c1-965). Answer 13 = choice B (index 1). Variant 10.
Really unfolds: raster of the flat square, each cell folded into triangle OEK (|x|,|y| sorted), walls where the folded side of a cut changes."""
import json
from collections import Counter, deque
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-965': return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json')))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [9, 13, 16, 17, 25] and q['correct_index'] == 1

def unfold(half, c1, c2, n=40):
    """c1, c2: sign functions of the two cuts in the folded triangle (0 <= y <= x <= half). Returns [(folded part, size, touches O)]."""
    N = 2*half*n
    def part(i, j):
        x, y = abs((i+.5)/n-half), abs((j+.37)/n-half)      # .37: never exactly on a diagonal or a cut
        x, y = max(x, y), min(x, y)
        return (c1(x, y) > 0, c2(x, y) > 0)
    g = [[part(i, j) for j in range(N)] for i in range(N)]
    seen = [[0]*N for _ in range(N)]; out = []
    for i in range(N):
        for j in range(N):
            if seen[i][j]: continue
            seen[i][j] = 1; Q = deque([(i, j)]); k = 0; O = False
            while Q:
                a, b = Q.popleft(); k += 1; O |= (a, b) == (N//2, N//2)
                for c, d in ((a+1, b), (a-1, b), (a, b+1), (a, b-1)):
                    if 0 <= c < N and 0 <= d < N and not seen[c][d] and g[c][d] == g[i][j]:
                        seen[c][d] = 1; Q.append((c, d))
            out.append((g[i][j], k, O))
    return [o for o in out if o[1] > n]                      # drop raster specks at the tips

# main: OE = 6; cut PQ is y = x - 2 (P(2,0), Q(6,4)); cut SR is x = 4 (S(4,0), R(4,4))
pq, sr = (lambda x, y: x-y-2), (lambda x, y: x-4)
assert pq(2, 0) == 0 == pq(6, 4) and sr(4, 4) == 0 and pq(4, 2) == 0    # they cross at (4,2), inside
r = unfold(6, pq, sr); c = Counter(p for p, *_ in r)
print('main', len(r), dict(c))
assert len(r) == 13 == CH[1]
assert c == {(False, False): 1, (True, False): 4, (True, True): 4, (False, True): 4}      # O part; along PS; at E; at K
assert [p for p, _, O in r if O] == [(False, False)]
inside = sum(v for p, v in c.items() if not p[1]); frame = sum(v for p, v in c.items() if p[1])
assert (inside, frame) == (4+1, 8)                             # solution 1: square of side 8, then the frame
assert 2*4 == 8 and 2*2*2 == 8 and 4*2 == 8 and 1+3*4 == 13 and 8//2 == 4
# traps as spoken
k = sorted(c.values()); one, fours = k[0], k[1:]; assert (one, fours) == (1, [4, 4, 4])
assert one+sum(fours[:2]) == CH[0]                             # A: missed one four-piece part
assert len(k)*4 == CH[2] and len(k)*4+1 == CH[3]               # C: O part opened into 4; D: that plus one for the center
assert one+len(fours)*8 == CH[4]                               # E: one-fold parts opened into 8
# which folds each part touches (OE: y = 0, OK: x = y), sampled along the folds
at = lambda x, y: (pq(x, y) > 0, sr(x, y) > 0)
OE = {at(t/10+.05, 0) for t in range(60)}; OK = {at(t/10+.05, t/10+.05) for t in range(60)}
assert OE & OK == {(False, False)} and OE - OK == {(True, False), (True, True)} and OK - OE == {(False, True)}
# solution 1: 8 copies of PQ = 4 V's (tips = copies of P), each arm crosses the square of side 8 once
im = lambda x, y: [(a*s, b*t) for a, b in ((x, y), (y, x)) for s in (1, -1) for t in (1, -1)]
assert len(set(im(2, 0))) == 4 and len(set(im(4, 2))) == 8 and len(set(im(4, 4))) == 4 and len(set(im(6, 4))) == 8
# variant: 16 by 16, both cuts from OE to OK, crossing once inside. Topology only, so test several placements.
def line(p, t):
    (a, b), (c, d) = (p, 0), (t, t)
    return lambda x, y: (x-a)*(d-b)-(y-b)*(c-a)
for (p1, t1), (p2, t2) in [((2, 6), (4, 4)), ((2, 7), (5, 3)), ((3, 6), (6, 2))]:
    assert p1 < p2 and t1 > t2                                 # so they cross once inside
    v = unfold(8, line(p1, t1), line(p2, t2), 24); cv = sorted(Counter(p for p, *_ in v).values())
    print('variant', len(v), cv); assert len(v) == 10 and cv == [1, 1, 4, 4] and 1+4+4+1 == 10
print('all checks pass')
