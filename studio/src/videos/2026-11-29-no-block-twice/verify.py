"""Verify amc_practice_amc8_counting_template:c1-478 (round trip on a 3x2 street grid, no block twice).

Out: right/up from A=(0,0) to B=(3,2). Back: left/down. Reversed, the way back is also a right/up route,
so a round trip = ordered pair (out, back) of right/up routes with no edge (block) in common. Corners may be shared.
"""
from itertools import combinations


def routes(w, h):
    n = w + h
    return [''.join('U' if i in ups else 'R' for i in range(n)) for ups in combinations(range(n), h)]


def blocks(r):
    x = y = 0
    out = set()
    for c in r:
        nx, ny = (x + 1, y) if c == 'R' else (x, y + 1)
        out.add((x, y, nx, ny))
        x, y = nx, ny
    return out


def ok(p, q):
    return not (blocks(p) & blocks(q))


def homes(w, h):
    R = routes(w, h)
    return {p: [q for q in R if ok(p, q)] for p in R}


# ---- main question --------------------------------------------------------
R = routes(3, 2)
H = homes(3, 2)
assert len(R) == 10                                  # sol1 L: ten routes
assert 5 * 4 // 2 == 10
answer = sum(len(v) for v in H.values())
choices = [10, 20, 40, 90, 100]
correct_index = 1
assert answer == choices[correct_index] == 20

# sol1 list: bottom-then-right route RRRUU has 3 homes, all start Up and end Right
assert sorted(H['RRRUU']) == sorted(['UURRR', 'URURR', 'URRUR'])
assert all(q[0] == 'U' and q[-1] == 'R' for q in H['RRRUU'])
assert [r for r in R if r[0] == 'U' and r[-1] == 'R'] == sorted(H['RRRUU'], reverse=True) or \
    set(r for r in R if r[0] == 'U' and r[-1] == 'R') == set(H['RRRUU'])
assert len(H['UURRR']) == 3                          # its mirror also 3
assert len(H['RURUR']) == 0                          # zigzag blocks every way home
up_first = [r for r in R if r[0] == 'U']
right_first = [r for r in R if r[0] == 'R']
assert len(up_first) == 4 and len(right_first) == 6
assert sorted((len(H[r]) for r in up_first), reverse=True) == [3, 3, 2, 2]
assert sum(len(H[r]) for r in up_first) == 10
assert sorted((len(H[r]) for r in right_first), reverse=True) == [3, 3, 2, 1, 1, 0]
assert sum(len(H[r]) for r in right_first) == 10
assert max(len(v) for v in H.values()) == 3          # trap 40: no route has 4 ways home

# sol2: corners. A compatible pair always splits A's two blocks and B's two blocks
for p in R:
    for q in H[p]:
        assert p[0] != q[0] and p[-1] != q[-1]
# case 1: up-first ends R (3 choices), right-first ends U (3 choices): 9 pairs, 1 shares a block -> 8
c1u = [r for r in R if r[0] == 'U' and r[-1] == 'R']
c1r = [r for r in R if r[0] == 'R' and r[-1] == 'U']
assert len(c1u) == 3 and len(c1r) == 3
bad1 = [(p, q) for p in c1u for q in c1r if not ok(p, q)]
assert bad1 == [('URRUR', 'RURRU')]
assert 3 * 3 - len(bad1) == 8
# case 2: up-first ends U -> only URRRU (straight along the middle street)
c2u = [r for r in R if r[0] == 'U' and r[-1] == 'U']
assert c2u == ['URRRU']
c2r = [r for r in R if r[0] == 'R' and r[-1] == 'R']
assert len(c2r) == 3
good2 = [q for q in c2r if ok('URRRU', q)]
assert len(good2) == 2 and 'RURUR' not in good2    # the zigzag shares a block
pairs = 8 + 2
assert pairs == 10
unordered = {frozenset((p, q)) for p in R for q in H[p]}
assert len(unordered) == 10 and 10 * 2 == answer
# touching at a corner is allowed: URRRU and RUURR cross at (1,1) but share no block
assert ok('URRRU', 'RUURR')

# traps
assert len(R) == 10                                  # 10: routes out only
assert len(unordered) == 10                          # 10: each pair once
assert len(R) * len(R) == 100                        # 100: every out with every back
assert len(R) * (len(R) - 1) == 90                   # 90: only ban the exact same route
assert not ok('RRRUU', 'RURRU') and 'RRRUU' != 'RURRU'   # two different routes sharing a block
assert len(R) * 4 == 40                              # 40: four ways home each (max is 3)

# trap 40 as spoken: ten pairs doubled twice
assert 10 * 2 * 2 == 40
# the shared block in case 1 and the zigzag's shared block in case 2 are the same middle block
MID = (1, 1, 2, 1)
assert blocks('URRUR') & blocks('RURRU') == {MID}
assert blocks('URRRU') & blocks('RURUR') == {MID}

# ---- variant: same 3x2 grid, the up block from corner (1,1) to (1,2) closed -------------
CLOSED = (1, 1, 1, 2)
RV = [r for r in R if CLOSED not in blocks(r)]
v_answer = sum(1 for p in RV for q in RV if ok(p, q))
assert v_answer == 12
v1u = [r for r in c1u if CLOSED not in blocks(r)]
v1r = [r for r in c1r if CLOSED not in blocks(r)]
assert len(c1u) - len(v1u) == 1 and len(v1u) == 2    # one up-first route uses it, two left
assert v1r == c1r and len(v1r) == 3                  # all three right-first routes still work
assert len(v1u) * len(v1r) == 6
assert [(p, q) for p in v1u for q in v1r if not ok(p, q)] == [('URRUR', 'RURRU')]   # shares the middle block
assert 6 - 1 == 5
assert CLOSED not in blocks('URRRU')                 # case 2 up-first route still open
good2v = [q for q in good2 if CLOSED not in blocks(q)]   # good partners were RUURR, RRUUR
assert len(good2) == 2 and len(good2v) == 1          # one of the two uses the closed block
assert 5 + 1 == 6 and 6 * 2 == v_answer
assert v_answer not in choices
# 12 is never spoken before the variant pause (checked against narration.json)
import json, re, os
nar = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
before = []
for sc in nar['scenes']:
    if sc['id'] == 'try2':
        break
    before += sc['lines']
assert not any(re.search(r'\btwelve\b', l, re.I) for l in before)

print('main answer', answer, '| variant answer', v_answer)
for p in R:
    print(p, len(H[p]), H[p])
print('all checks passed')
