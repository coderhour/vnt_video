"""7 | 2^n - n^2, 1 <= n <= 200. Answer 59 (C). Variant: 7 | 2^n - n^3, 1..100 -> 14."""
import json
import re
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'amc_practice_amc10_mixed_template:c1-252'


def matches(e, top):  # exact integers, no modular shortcut
    return [n for n in range(1, top + 1) if (2**n - n**e) % 7 == 0]


M = matches(2, 200)
BLOCK = [2, 4, 5, 6, 10, 15]
assert len(M) == 59 and M[:6] == BLOCK and matches(2, 21) == BLOCK

# intro, asked: 32 - 25 = 7; divisible exactly when the remainders match
assert 2**5 == 32 and 5**2 == 25 and 32 - 25 == 7 and 32 % 7 == 25 % 7 == 4
assert M == [n for n in range(1, 201) if 2**n % 7 == n**2 % 7]

# the loops
loop = [2**k % 7 for k in range(1, 4)]
sq = [c * c % 7 for c in range(1, 8)]
assert loop == [2, 4, 1] and 2**4 % 7 == 2
assert sq == [1, 4, 2, 2, 4, 1, 0]
assert all(2**n % 7 == loop[(n - 1) % 3] and n * n % 7 == sq[(n - 1) % 7] for n in range(1, 211))
assert (7 + 2)**2 == 7 * 11 + 2 * 2
assert lcm(3, 7) == 21

# solution 1: rows of seven, zero differences, leftovers
assert [sum(7 * r < m <= 7 * r + 7 for m in BLOCK) for r in range(3)] == [4, 1, 1]
assert [n for n in M if 2**n == n * n] == [2, 4]
assert 9 * 21 == 189 and 200 - 189 == 11 and 190 - 189 == 1 and len([m for m in M if m <= 189]) == 54 == 9 * 6
assert [m - 189 for m in M if m > 189] == [2, 4, 5, 6, 10] and 54 + 5 == 59
assert [m for m in M if m > 189] == [191, 193, 194, 195, 199]

# solution 2: every box (step, column) once, two matches per row
box = {((n - 1) % 3 + 1, (n - 1) % 7 + 1): n for n in range(1, 22)}
assert len(box) == 21 and box[2, 1] == 8
assert [[box[s, c] for c in range(1, 8)] for s in range(1, 4)] == [
    [1, 16, 10, 4, 19, 13, 7], [8, 2, 17, 11, 5, 20, 14], [15, 9, 3, 18, 12, 6, 21]]
green = {(s, c): box[s, c] for s, c in box if loop[s - 1] == sq[c - 1]}
assert green == {(1, 3): 10, (1, 4): 4, (2, 2): 2, (2, 5): 5, (3, 1): 15, (3, 6): 6}
assert [sq.count(r) for r in loop] == [2, 2, 2]
assert 10 * 21 == 210 and len(matches(2, 210)) == 60
assert [m for m in matches(2, 210) if m > 200] == [204] and (201 - 189, 204 - 189, 210 - 189) == (12, 15, 21)

# traps: A 54 = full blocks only, B 57 = rate, D 60 = ten blocks, E 63 = zero column counted
assert 9 * 6 == 54 and 57 < 200 * 6 / 21 < 57.5 and 10 * 6 == 60 and 9 * 7 == 63
assert all(sum(loop[s - 1] == sq[c - 1] for s in (1, 2, 3)) == (c != 7) for c in range(1, 8))  # one match per nonzero column

# variant
V = matches(3, 100)
cubes = [c**3 % 7 for c in range(1, 8)]
assert len(V) == 14 and cubes == [1, 1, 6, 1, 6, 6, 0]
assert [c for c in range(1, 8) if cubes[c - 1] == 1] == [1, 2, 4] and not {2, 4} & set(cubes)
assert matches(3, 21) == [9, 15, 18] and 4 * 21 == 84 and 100 - 84 == 16 and len([v for v in V if v <= 84]) == 12
assert [v - 84 for v in V if v > 84] == [9, 15] and 12 + 2 == 14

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
    assert [int(re.sub(r'\D', '', c)) for c in q['choices']] == [54, 57, 59, 60, 63] and q['correct_index'] == 2
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [re.sub(r'<[^>]+> ?', '', l) for s in scenes for l in s['lines']]
assert len(lines) <= 58 and "Hi, I'm Vantee." in lines and sum('Vantee' in l for l in lines) == 1
assert max(map(len, lines)) <= 95, max(lines, key=len)
print('ok:', len(lines), 'lines')
