"""5^n vs n^5 (divide by 7), 1 <= n <= 126. Answer 18 (C). Variant: 2^n vs n^2 (divide by 5), 1..60 -> 12."""
import json
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'amc_practice_amc10_number_theory_template:c4-017'


def matches(a, p, top):  # exact integers, no modular shortcut
    return [n for n in range(1, top + 1) if a**n % p == n**a % p]


M = matches(5, 7, 126)
assert len(M) == 18
assert M[:6] == [2, 4, 5, 27, 31, 36] and M == [m + 42 * k for k in range(3) for m in M[:6]]

# intro: 25 and 32 both leave 4
assert 5**2 % 7 == 2**5 % 7 == 4

# loops and the workings shown on screen
loop = [5**k % 7 for k in range(1, 7)]
fifth = [c**5 % 7 for c in range(1, 8)]
assert loop == [5, 4, 6, 2, 3, 1] and 5**7 % 7 == 5
assert fifth == [1, 4, 5, 2, 3, 6, 0]
assert [5 * r % 7 for r in loop] == loop[1:] + loop[:1]
assert 32 == 7 * 4 + 4 and 3**5 == 243 == 7 * 34 + 5 and 4**5 == 1024 == 7 * 146 + 2 and 36 == 7 * 5 + 1
assert all(n**5 % 7 == fifth[(n - 1) % 7] and 5**n % 7 == loop[(n - 1) % 6] for n in range(1, 127))
assert lcm(6, 7) == 42 and 126 == 3 * 42

# solution 1: matches per row of seven
assert [sum(7 * r < m <= 7 * r + 7 for m in M) for r in range(6)] == [3, 0, 0, 1, 1, 1]
# solution 2: every box (step, column) once, one match per step row
box = {((n - 1) % 6 + 1, (n - 1) % 7 + 1): n for n in range(1, 43)}
assert len(box) == 42 and box[4, 3] == 10 and sorted(fifth) == list(range(7))
match = {(s, c) for s in range(1, 7) for c in range(1, 8) if loop[s - 1] == fifth[c - 1]}
assert match == {(1, 3), (2, 2), (3, 6), (4, 4), (5, 5), (6, 1)}
assert [box[b] for b in sorted(match)] == [31, 2, 27, 4, 5, 36]

# box contents printed in the brief
rows = [[box[s, c] for c in range(1, 8)] for s in range(1, 7)]
assert rows == [[1, 37, 31, 25, 19, 13, 7], [8, 2, 38, 32, 26, 20, 14], [15, 9, 3, 39, 33, 27, 21],
                [22, 16, 10, 4, 40, 34, 28], [29, 23, 17, 11, 5, 41, 35], [36, 30, 24, 18, 12, 6, 42]]
assert 9 * 9 == 7 * 11 + 2 * 2 and 9**5 % 7 == 2**5 % 7

# traps: 14, 16, 21, 24
assert 14 % 3 and 16 % 3 and 2 * 7 == 14 and 18 - 2 == 16
assert 3 * 7 == 21 and 4 * 6 == 24 and 4 * 42 == 168 > 126

# variant
V = matches(2, 5, 60)
assert len(V) == 12 and V[:4] == [2, 4, 16, 18] and lcm(4, 5) == 20
assert [2**k % 5 for k in range(1, 5)] == [2, 4, 3, 1] and [c**2 % 5 for c in range(1, 6)] == [1, 4, 4, 1, 0]
vbox = {(s, c) for s in range(1, 5) for c in range(1, 6) if 2**s % 5 == c**2 % 5}
assert vbox == {(2, 2), (2, 3), (4, 1), (4, 4)}

vrows = {((n - 1) % 4 + 1, (n - 1) % 5 + 1): n for n in range(1, 21)}
assert [[vrows[s, c] for c in range(1, 6)] for s in range(1, 5)] == [
    [1, 17, 13, 9, 5], [6, 2, 18, 14, 10], [11, 7, 3, 19, 15], [16, 12, 8, 4, 20]]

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
    assert q['choices'][q['correct_index']] == r'\(18\)'
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 60 and "Hi, I'm Vantee." in lines and sum('Vantee' in l for l in lines) == 1
assert max(map(len, lines)) <= 105, max(lines, key=len)
print('ok:', len(lines), 'lines')
