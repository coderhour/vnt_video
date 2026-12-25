"""Verify 2026-12-25-one-five-eight-last-stone (amc_practice_amc10_mock_test_template:c2-078). Answer 31 = D (index 3). Variant 9."""
import json, sys
from functools import lru_cache
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.setrecursionlimit(5000)

def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-078' and 'prompt' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [28, 29, 30, 31, 32] and q['correct_index'] == 3

def solver(moves):
    @lru_cache(None)
    def win(n): return any(n >= m and not win(n - m) for m in moves)   # player to move wins
    return win
win = solver((1, 5, 8))
red = [n for n in range(0, 101) if not win(n)]
assert len([n for n in red if n]) == 31 == CH[3]

# solution 1: colors, every stated move, and the repeat
assert [n for n in range(21) if not win(n)] == [0, 2, 4, 6, 13, 15, 17, 19]
left = lambda n: {n - m for m in (1, 5, 8) if n >= m}
assert left(2) == {1} and left(3) == {2} and left(4) == {3} and left(6) == {5, 1} and left(7) == {6, 2}
assert (9-5, 11-5, 10-8, 12-8) == (4, 6, 2, 4) and left(13) == {12, 8, 5}
assert left(15) == {14, 10, 7} and left(17) == {16, 12, 9} and left(19) == {18, 14, 11}
assert all(win(x) for r in (2, 4, 6, 13, 15, 17, 19) for x in left(r))
assert [win(n) for n in range(13, 21)] == [win(n) for n in range(8)]          # 8 matching piles = biggest move
assert not all(win(n) == win(n + p) for p in range(1, 13) for n in range(200))
assert all(win(n) == (n % 13 not in (0, 2, 4, 6)) for n in range(2000))
rows = [[n for n in red if n // 13 == r] for r in range(8)]
assert [len(r) for r in rows] == [4]*8 and 7*13 - 1 == 90 and rows[7] == [91, 93, 95, 97] and len(red) == 32

# solution 2: the reply table always hands back a red, for EVERY red pile and EVERY legal move
for n in range(1, 2000):
    r = n % 13
    if r in (0, 2, 4, 6):
        for m in (1, 5, 8):
            if m > n: continue
            if n == 6 and m == 5: reply = 1
            else: reply = {5: 8, 8: 5}.get(m) or (8 if r == 0 else 1)
            rest = n - m - reply
            assert rest >= 0 and rest % 13 in (0, 2, 4, 6), (n, m)
            if m != 1 and n != 6: assert rest % 13 == r
            if m == 1: assert rest % 13 == (4 if r == 0 else r - 2)
    else:                                                                       # first player's opening from green
        m = {1: 1, 3: 1, 5: 1, 7: 1, 9: 5, 11: 5, 8: 8, 10: 8, 12: 8}[r]
        assert m <= n and (n - m) % 13 in (0, 2, 4, 6)
col = {r: [n for n in range(1, 101) if n % 13 == r] for r in (0, 2, 4, 6)}
assert [len(col[r]) for r in (0, 2, 4, 6)] == [7, 8, 8, 8]
assert (col[0][0], col[0][-1], col[2][0], col[2][-1]) == (13, 91, 2, 93)
# examples in the brief
assert 32 % 13 == 6 and 32-5-8 == 19 and 19 % 13 == 6 and 32-8-5 == 19
assert 26 % 13 == 0 and 26-1-8 == 17 and 17 % 13 == 4 and 30 % 13 == 4 and 30-1-1 == 28 and 28 % 13 == 2

# traps
assert 7*4 == CH[0]
assert len([n for n in red if 1 <= n <= 93]) == CH[1]
assert 100*4//13 == CH[2]
assert len(red) == CH[4]

# variant: take 1, 3 or 4; n from 1 to 30
w = solver((1, 3, 4))
vred = [n for n in range(31) if not w(n)]
assert vred == [0, 2, 7, 9, 14, 16, 21, 23, 28, 30] and len(vred) - 1 == 9
assert [w(n) for n in range(7, 11)] == [w(n) for n in range(4)] and all(w(n) == (n % 7 not in (0, 2)) for n in range(1000))

# script shape
N = json.load(open(HERE / "narration.json")); sc = N["scenes"]
L = [l for s in sc for l in s['lines']]
assert len(L) <= 60, len(L)
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
import tts
for l in L:
    c = N.get("captions", {}).get(l) or tts.caption(l, True)
    if '-v' in sys.argv: print(len(c), c)
    assert len(c) <= 105, c
assert all(k in L for k in N['captions'])
print('all checks pass:', len(red) - 1, len(vred) - 1, 'lines', len(L), 'words', sum(len(l.split()) for l in L))
