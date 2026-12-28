"""7 | 3^n + n^3, 1 <= n <= 100. Answer 16 (D). Variant: 5 | 2^n + n^3, 1..50 -> 11."""
import json
import re
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'amc_practice_amc10_number_theory_template:c4-071'


def matches(a, p, top):  # exact integers, no modular shortcut
    return [n for n in range(1, top + 1) if (a**n + n**3) % p == 0]


M = matches(3, 7, 100)
BLOCK = [6, 9, 12, 15, 24, 39]
assert len(M) == 16 and matches(3, 7, 42) == BLOCK

# asked: n = 6; divisible exactly when the remainders add to a multiple of 7 (here always 7 itself)
assert 3**6 == 729 == 104 * 7 + 1 and 6**3 == 216 == 30 * 7 + 6 and 729 + 216 == 945 == 135 * 7
assert M == [n for n in range(1, 101) if 3**n % 7 + n**3 % 7 == 7]

# the loops
loop = [3**k % 7 for k in range(1, 7)]
cube = [c**3 % 7 for c in range(1, 8)]
assert loop == [3, 2, 6, 4, 5, 1] and 3**7 % 7 == 3 and [3 * r % 7 for r in loop] == loop[1:] + loop[:1]
assert (3 * 3, 2 * 3, 6 * 3, 4 * 3, 5 * 3) == (7 + 2, 6, 2 * 7 + 4, 7 + 5, 2 * 7 + 1)
assert cube == [1, 1, 6, 1, 6, 6, 0]
assert (8, 27, 64, 125, 216, 343) == (7 + 1, 3 * 7 + 6, 9 * 7 + 1, 17 * 7 + 6, 30 * 7 + 6, 49 * 7)
assert all(3**n % 7 == loop[(n - 1) % 6] and n**3 % 7 == cube[(n - 1) % 7] for n in range(1, 127))
assert 9**3 == 729 == 7 * 103 + 2**3
assert lcm(6, 7) == 42

# solution 1: list rows, leftovers
assert [[3**n % 7 for n in range(7 * r + 1, 7 * r + 8)] for r in range(6)] == [
    [3, 2, 6, 4, 5, 1, 3], [2, 6, 4, 5, 1, 3, 2], [6, 4, 5, 1, 3, 2, 6],
    [4, 5, 1, 3, 2, 6, 4], [5, 1, 3, 2, 6, 4, 5], [1, 3, 2, 6, 4, 5, 1]]
assert [sum(7 * r < m <= 7 * r + 7 for m in BLOCK) for r in range(6)] == [1, 2, 1, 1, 0, 1]
assert 2 * 42 == 84 and 100 - 84 == 16 and 85 - 84 == 1 and len([m for m in M if m <= 84]) == 12 == 2 * 6
assert [m for m in M if m > 84] == [90, 93, 96, 99] and [m - 84 for m in M if m > 84] == [6, 9, 12, 15] and 12 + 4 == 16

# solution 2: only multiples of three, two rows of seven
assert set(cube) == {0, 1, 6} and all(3**n % 7 for n in range(1, 127)) and all(m % 3 == 0 for m in M)
assert loop.index(6) + 1 == 3 and loop.index(1) + 1 == 6
rows = {s: [next(n for n in range(s, 43, 6) if n % 7 == c % 7) for c in range(1, 8)] for s in (3, 6)}
assert rows == {3: [15, 9, 3, 39, 33, 27, 21], 6: [36, 30, 24, 18, 12, 6, 42]}
assert all(len(list(range(s, 43, 6))) == 7 for s in (3, 6))
assert [c for c in range(1, 8) if cube[c - 1] == 1] == [1, 2, 4] and [c for c in range(1, 8) if cube[c - 1] == 6] == [3, 5, 6]
assert sorted([rows[3][c - 1] for c in (1, 2, 4)] + [rows[6][c - 1] for c in (3, 5, 6)]) == BLOCK
assert 3 * 42 == 126 and len(matches(3, 7, 126)) == 18 and [m for m in matches(3, 7, 126) if m > 100] == [108, 123]
assert 18 - 2 == 16

assert all((b - a) % 7 for s in (3, 6) for a in range(s, 43, 6) for b in range(a + 6, 43, 6))

# traps: A 12 = two full blocks, B 14 = rate, C 15 = one match missed (99 is the last), E 18 = three full blocks
assert 2 * 6 == 12 and 14 < 100 * 6 / 42 < 14.3 and M[-1] == 99 and len(M) - 1 == 15 and 3 * 6 == 18

# variant
V = matches(2, 5, 50)
vloop, vcube = [2**k % 5 for k in range(1, 5)], [c**3 % 5 for c in range(1, 6)]
assert len(V) == 11 and vloop == [2, 4, 3, 1] and 2**5 % 5 == 2 and vcube == [1, 3, 2, 4, 0] and lcm(4, 5) == 20
assert matches(2, 5, 20) == [3, 4, 6, 17] and len([v for v in V if v <= 40]) == 8
assert [v - 40 for v in V if v > 40] == [3, 4, 6] and 50 - 40 == 10 and 8 + 3 == 11
vbox = {((n - 1) % 4 + 1, (n - 1) % 5 + 1): n for n in range(1, 21)}
assert [[vbox[s, c] for c in range(1, 6)] for s in range(1, 5)] == [
    [1, 17, 13, 9, 5], [6, 2, 18, 14, 10], [11, 7, 3, 19, 15], [16, 12, 8, 4, 20]]
assert {b: n for b, n in vbox.items() if vloop[b[0] - 1] + vcube[b[1] - 1] == 5} == {(1, 2): 17, (2, 1): 6, (3, 3): 3, (4, 4): 4}

# bank (skipped if the vnt repo is not here) and narration shape
bank = Path('/home/brad/code/vnt/priv/quiz_banks') / (QID.split(':')[0] + '.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == QID.split(':')[1]:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert [int(re.sub(r'\D', '', c)) for c in q['choices']] == [12, 14, 15, 16, 18] and q['correct_index'] == 3
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [re.sub(r'<[^>]+> ?', '', l) for s in scenes for l in s['lines']]
assert len(lines) <= 58, len(lines)
assert "Hi, I'm Vantee." in lines and sum('Vantee' in l for l in lines) == 1
assert max(map(len, lines)) <= 95, max(lines, key=len)
print('ok:', len(lines), 'lines')
