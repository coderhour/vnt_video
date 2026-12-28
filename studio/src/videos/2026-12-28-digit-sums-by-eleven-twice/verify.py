"""verify.py for 2026-12-28-digit-sums-by-eleven-twice (amc_practice_amc10_number_theory_template:c1-687).
Smallest n with digit sums of n and n+1 both divisible by 11. Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')

def S(n): return sum(map(int, str(n)))
def nines(n):
    s = str(n)
    return len(s) - len(s.rstrip('9'))
def works(n, m): return S(n) % m == 0 and S(n + 1) % m == 0
def smallest(m): return next(n for n in range(1, 10**7) if works(n, m))

choices = [199999, 289999, 1999999, 2899999, 3799999]
ans = smallest(11)
assert ans == 2899999 == choices[3]

def find(o):  # the question, wherever it sits in the bank file
    if isinstance(o, dict):
        if o.get('id') == 'c1-687': return o
        o = list(o.values())
    return next((r for x in o if (r := find(x))), None) if isinstance(o, list) else None
if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert q['correct_index'] == 3
    assert [int(''.join(filter(str.isdigit, c))) for c in q['choices']] == choices

# asked / sol1-roll
assert S(14) == 1 + 4 == 5 and S(15) == 6
assert (S(59), S(60)) == (14, 6) and 14 - 6 == 8 == 9 - 1
# carry law: n with k trailing nines drops by 9k - 1 (k = 0: up by one)
assert all(S(n) - S(n + 1) == 9 * nines(n) - 1 for n in range(1, 200000))
# sol1-drops
assert (S(199), S(200)) == (19, 2) and 19 - 2 == 17
assert [9 * k - 1 for k in range(1, 7)] == [8, 17, 26, 35, 44, 53]
assert 44 == 4 * 11 and [k for k in range(1, 20) if (9 * k - 1) % 11 == 0] == [5, 16]
assert 10**16 - 1 > ans                                   # sixteen nines: far bigger
# sol1-front
assert 5 * 9 == 45 and 45 % 11 and 45 + 10 == 55 == 5 * 11
assert [d for d in range(0, 10) if (45 + d) % 11 == 0] == []                 # no front, or one digit: never
two = [f for f in range(10, 100) if (45 + S(f)) % 11 == 0]
assert two[:3] == [19, 28, 37] and all(S(f) == 10 for f in two)
assert nines(1999999) == 6 and S(1999999) - S(2000000) == 53
assert 2 + 8 + 45 == 55 == S(ans) and S(2900000) == 11 and ans + 1 == 2900000 and nines(ans) == 5
# sol2
assert -9 == -11 + 2 and all((1 - 9 * k) % 11 == (1 + 2 * k) % 11 for k in range(50))
assert [1 + 2 * k for k in range(1, 6)] == [3, 5, 7, 9, 11]
assert next(m for m in range(1, 1000) if S(m) == 11) == 29 == next(m for m in range(1, 1000) if S(m) % 11 == 0)
assert 29 * 10**5 - 1 == ans
# traps
assert (S(199999), S(200000), nines(199999)) == (46, 2, 5)
assert (S(289999), S(290000), nines(289999)) == (46, 11, 4)
assert (S(1999999), S(2000000)) == (55, 2)
assert (S(3799999), S(3800000), nines(3799999)) == (55, 11, 5)
assert [works(c, 11) for c in choices] == [False, False, False, True, True] and 28 < 37
# variant: multiples of 17
v = smallest(17)
assert v == 8899 and S(v) == 34 and S(8900) == 17 and 2 * 9 == 18 and 18 + 16 == 34
assert [k for k in range(1, 25) if (9 * k - 1) % 17 == 0] == [2, 19]
assert [f for f in range(0, 100) if (18 + S(f)) % 17 == 0][:3] == [79, 88, 97] and nines(7999) == 3
# script guard: length, and no leftovers from the parent (multiples of 5 and 7)
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert not any(w in ' '.join(lines).lower() for w in ('multiple of five', 'multiples of five', 'of seven ', 'of seven.', 'quentin', 'forty-nine', 'sixty-nine'))
print('all checks pass: answer', ans, 'variant', v)
