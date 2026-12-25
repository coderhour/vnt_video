"""Brute force for amc_practice_amc10_counting_template:c3-014, its two solutions, traps, variant and brief samples."""
import json
from collections import Counter
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
COLS = list(product('RWB', repeat=2))
dbl = lambda c: c[0] == c[1]
fits = lambda a, b: len(set(a + b)) == 3
ok = lambda g: all(fits(a, b) for a, b in zip(g, g[1:]))
typ = lambda g: ''.join('D' if dbl(c) else 'M' for c in g)
grids = lambda n: [g for g in product(COLS, repeat=n) if ok(g)]

# answer, straight from all 3^8 paintings
assert 3 ** 8 == 6561 == len(COLS) ** 4
G = grids(4)
assert len(G) == 720 and 720 < 6561 / 2  # "wipes out most of them"

# solution 1: transitions from every column, then the table
assert sum(map(dbl, COLS)) == 3 and len(COLS) == 9
for c in COLS:
    nxt = Counter(dbl(d) for d in COLS if fits(c, d))
    assert (nxt[True], nxt[False]) == ((0, 2) if dbl(c) else (1, 4))
table = [(3, 6), (6, 30), (30, 132), (132, 588)]
for n, row in enumerate(table, 1):
    k = Counter(dbl(g[-1]) for g in grids(n))
    assert (k[True], k[False]) == row
for (s, d), new in zip(table, table[1:]):
    assert new == (d, 2 * s + 4 * d)
assert 132 + 588 == 720

# solution 2: by the places of the doubles
pat = Counter(map(typ, G))
assert pat == {'MMMM': 6*4*4*4, 'DMMM': 3*2*4*4, 'MDMM': 6*1*2*4, 'MMDM': 48, 'MMMD': 96,
               'DMDM': 3*2*1*2, 'MDMD': 12, 'DMMD': 3*2*4*1}
assert (pat['MMMM'], pat['DMMM'], pat['MDMM'], pat['DMDM'], pat['DMMD']) == (384, 96, 48, 12, 24)
assert 96 + 48 + 48 + 96 == 288 and 12 + 12 + 24 == 48 and 384 + 288 + 48 == 720

# traps
assert sum(not dbl(g[-1]) for g in G) == 588
assert len(grids(2)) == 36 and 36 * 4 * 4 == 576
bad = [(3, 6)]
for _ in range(3):
    s, d = bad[-1]
    bad.append((2 * d, 2 * s + 4 * d))
assert bad == [(3, 6), (12, 30), (60, 144), (288, 696)] and sum(bad[-1]) == 984

# variant: first column red over red
for n, row in enumerate([(1, 0), (0, 2), (2, 8), (8, 36)], 1):
    k = Counter(dbl(g[-1]) for g in grids(n) if g[0] == ('R', 'R'))
    assert (k[True], k[False]) == row
assert sum(g[0] == ('R', 'R') for g in G) == 44

# paintings used in brief.md (columns, top then bottom)
P = lambda s: tuple(tuple(c) for c in s.split())
for s, t in {'RW BB WR BW': 'MDMM', 'RW BR WB RW': 'MMMM', 'RR WB RW BR': 'DMMM', 'RW BB RW WB': 'MDMM',
             'RR WB RR BW': 'DMDM', 'RR WB RW BB': 'DMMD', 'RW WB BR WW': 'MMMD'}.items():
    assert ok(P(s)) and typ(P(s)) == t, s
assert [fits(a, b) for a, b in zip(P('RW WR BB RW'), P('RW WR BB RW')[1:])] == [False, True, True]
assert len(set('RRWW')) == 2

# bank and script
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c3-014' and 'prompt' in o:
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from find(v)
q, = find(json.loads(BANK.read_text()))
assert q['choices'][q['correct_index']] == r'\(720\)'
assert [c.strip('\\()') for c in q['choices']] == ['384', '576', '588', '720', '984']
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60
print('all checks pass;', len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words')
