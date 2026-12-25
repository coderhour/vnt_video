"""15 stickers of each digit, pages 1, 2, 3... (amc8 counting c1-162). Every number the narration says."""
from collections import Counter

def use(a, b): return Counter(''.join(map(str, range(a, b + 1))))
def last(k):
    p = 0
    while max(use(1, p + 1).values()) <= k: p += 1
    return p
def used_up(d, k):  # page on which copy number k of digit d is used
    return next(p for p in range(1, 999) if use(1, p)[d] >= k)

CH = [41, 49, 50, 51, 59]
assert last(15) == 50 == CH[2]
# solution 1
one = lambda p: use(1, p)['1']
assert str(22).count('2') == 2
assert (one(1), one(10), one(11), one(19)) == (1, 2, 4, 12) and all(str(p).count('1') == 1 for p in range(12, 20)) and len(range(12, 20)) == 8
assert [p for p in range(20, 60) if '1' in str(p)] == [21, 31, 41, 51] and (one(21), one(31), one(41)) == (13, 14, 15)
assert all('1' not in str(p)[0] for p in range(20, 100))
assert min('0123456789', key=lambda d: used_up(d, 15)) == '1' and used_up('1', 15) == 41 and used_up('2', 15) > 41
assert not any('1' in str(p) for p in range(42, 51))
# no digit ever gets ahead of the 1; the first digit shown in every place is a 1
assert all(max(use(1, p).values()) == one(p) for p in range(1, 300))
assert all(next(str(p)[-k] for p in range(1, 2000) if len(str(p)) >= k) == '1' for k in (1, 2, 3))
# solution 2: pages 1-49
u = use(1, 49)
assert [p for p in range(1, 50) if p % 10 == 4] == [4, 14, 24, 34, 44]
for d in range(1, 5):
    assert sum(p % 10 == d for p in range(1, 50)) == 5 and [p for p in range(1, 50) if p // 10 == d] == list(range(10 * d, 10 * d + 10)) and u[str(d)] == 15
assert u['0'] == 4 and all(u[str(d)] == 5 for d in range(5, 10))
# traps
assert used_up('1', 15) == CH[0] and used_up('4', 15) == CH[1] and all(use(1, 50)[d] <= 15 for d in '0123456789')
assert CH[3] == last(15) + 1 and use(1, 51)['1'] == 16 and use(1, 59)['1'] == 16
# variant: 25 of each
assert all(sum(p % 10 == d for p in range(1, 100)) == 10 == sum(p // 10 == d for p in range(1, 100)) for d in range(1, 10))
assert (one(99), one(100), one(101), one(102), one(103)) == (20, 21, 23, 24, 25) and last(25) == 103
assert max(use(1, 103)[d] for d in '023456789') == 21 and all('1' in str(p) for p in range(104, 200))
print('ok: 50 (C); variant 103')
