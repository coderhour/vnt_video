"""Check every number in the multiples-of-12 video: brute force, both solutions, traps, variant, bank answer."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'c1-058'


def d(n):  # naive on purpose: independent of the exponent rule
    return sum(n % k == 0 for k in range(1, n + 1))


def flat(cols, rows):  # grid with cols powers of 2 across, rows powers of 3 down
    return 2**(cols - 1) * 3**(rows - 1)


primes = [p for p in range(2, 200) if d(p) == 2]

# brute force
ALL = [n for n in range(12, 1000, 12) if d(n) == 12]
assert len(ALL) == 24
assert [k for k in range(1, 13) if 12 % k == 0] == [1, 2, 3, 4, 6, 12]

# solution 1: 12 x new prime
new = [p for p in primes if p > 3 and 12 * p < 1000]
assert 12 * 83 == 996 and 12 * 89 == 1068 and primes[primes.index(83) + 1] == 89
assert [[p for p in new if p // 10 == t] for t in range(9)] == [
    [5, 7], [11, 13, 17, 19], [23, 29], [31, 37], [41, 43, 47], [53, 59], [61, 67], [71, 73, 79], [83]]
assert len(new) == 21 and (2 + 4, 6 + 2 + 2, 10 + 3 + 2 + 2, 17 + 3, 20 + 1) == (6, 10, 17, 20, 21)
assert [k for k in range(1, 61) if 60 % k == 0] == sorted([1, 2, 4, 3, 6, 12] + [5, 10, 20, 15, 30, 60])
# flat grids of 12 boxes that contain the 3 x 2 grid
grids = {(c, 12 // c): flat(c, 12 // c) for c in (1, 2, 3, 4, 6, 12)}
flats = {g: n for g, n in grids.items() if n % 12 == 0}
assert flats == {(3, 4): 108, (4, 3): 72, (6, 2): 96}
assert all(g[0] >= 3 and g[1] >= 2 for g in flats) and all(g[0] < 3 or g[1] < 2 for g in grids if g not in flats)
assert sorted([12 * p for p in new] + list(flats.values())) == ALL

# solution 2: the four products making 12
def splits(n, top):
    return [[]] if n == 1 else [[f] + r for f in range(min(n, top), 1, -1) if n % f == 0 for r in splits(n // f, f)]
assert splits(12, 12) == [[12], [6, 2], [4, 3], [3, 2, 2]]
assert 2**5 * 3 == 96 and 2**3 * 3**2 == 72 and 2**2 * 3**3 == 108
assert (3**5 * 2) % 4 and (3**2 * 2 * 5) % 4  # two must take the fifth power / the square

# traps
assert len(new) == 21 and 20 + 3 == 23 and len(new) - 1 == 20 and 21 + 3 * 2 == 27
assert flat(2, 6) == 486 and d(486) == 12 and 486 % 12 != 0

# variant: under 500, divisible by 18, 12 divisors
V = [n for n in range(18, 500, 18) if d(n) == 12]
vp = [p for p in primes if p > 3 and 18 * p < 500]
assert vp == [5, 7, 11, 13, 17, 19, 23] and 18 * 23 == 414 and 18 * 29 == 522
assert d(18) == 6 and {g: n for g, n in grids.items() if n % 18 == 0} == {(4, 3): 72, (3, 4): 108, (2, 6): 486}
assert sorted([18 * p for p in vp] + [72, 108, 486]) == V and len(V) == 10

# bank answer (skipped if the vnt repo is not on this machine)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == QID:
                return x
            x = list(x.values())
        for y in x if isinstance(x, list) else []:
            if r := find(y):
                return r
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and [int(c.strip('\\()')) for c in q['choices']] == [20, 21, 23, 24, 27]

# script limits
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(c in lines for c in n['captions'])
print('ok', len(lines), 'lines')
