"""Checks for 2^(2^2026) mod 77 (answer 16) and the variant 2^(2^2027) mod 77 (answer 25)."""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-037' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


def square_tower(top, m):
    """2^(2^top) mod m by squaring top times: no loops, no reduced exponents."""
    r = 2 % m
    for _ in range(top):
        r = r * r % m
    return r


# Direct answers, two independent ways, plus the method against true small towers
N, N2 = 2**2026, 2**2027
assert pow(2, N, 77) == square_tower(2026, 77) == 16
assert pow(2, N2, 77) == square_tower(2027, 77) == 25
for top in range(1, 13):
    assert 2**(2**top) % 77 == 2**(2**top % 30) % 77 == square_tower(top, 77)
q = find(json.loads(BANK.read_text()))
CHOICES = [int(c.strip('\\()')) for c in q['choices']]
assert CHOICES == [2, 4, 5, 9, 16] and CHOICES[q['correct_index']] == 16
assert '2^{\\left(2^{2026}\\right)}' in q['prompt'] and '77' in q['prompt']
assert len(str(N)) == 610

# Solution 1
assert 77 == 7 * 11
L7, L11 = [2, 4, 1], [2, 4, 8, 5, 10, 9, 7, 3, 6, 1]
for m, loop in ((7, L7), (11, L11)):
    assert loop == [2**k % m for k in range(1, len(loop) + 1)] and loop.index(1) == len(loop) - 1
assert 8 + 8 - 11 == 5
assert [2**k % 3 for k in range(1, 5)] == [2, 1, 2, 1] and N % 3 == 1
assert [2**k % 10 for k in range(1, 6)] == [2, 4, 8, 6, 2]
assert 2026 == 506 * 4 + 2 and N % 10 == 4
assert L7[N % 3 - 1] == 2 and L11[N % 10 - 1] == 5
assert 5 % 7 == 5 and 5 + 11 == 16 == 2 * 7 + 2
assert [n for n in range(77) if n % 7 == 2 and n % 11 == 5] == [16]

# Solution 2
assert [k for k in range(1, 31) if 2**k % 77 == 1] == [30]
assert [k for k in range(1, 31) if k % 3 == 0 and k % 10 == 0] == [30]
assert [2**k % 30 for k in range(1, 6)] == [2, 4, 8, 16, 2] and N % 30 == 4 and 2**4 == 16

# Traps
assert (2 % 11, 5 % 7) == (2, 5)
assert 2026 == 67 * 30 + 16 and 2**16 == 65536 == 851 * 77 + 9

# Variant
assert 2027 == 506 * 4 + 3 and N2 % 30 == 8
assert 2**8 == 256 == 3 * 77 + 25 and 3 * 77 == 231
assert (25 % 7, 25 % 11) == (L7[N2 % 3 - 1], L11[N2 % 10 - 1]) == (4, 3)

# Script and package limits
script = json.loads((HERE / 'narration.json').read_text())
lines = [re.sub(r'<[^>]*> ?', '', l) for s in script['scenes'] for l in s['lines']]
assert len(lines) <= 60
assert not [l for l in lines if len(l) > 103], [l for l in lines if len(l) > 103]
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and 'CHAPTERS' not in meta['description'] and '0:00 The question' in meta['description']
print('all checks pass;', len(lines), 'lines; title', len(meta['title']), 'chars')
