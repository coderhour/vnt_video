"""Verify c1-734 (swap the halves of a four-digit number) and every number the narration says."""
def swap(n):
    s = str(n)
    return int(s[2:] + s[:2])

def count(gap):
    return [n for n in range(1000, 10000) if n - swap(n) == gap and swap(n) >= 1000]

choices = [64, 65, 74, 75, 90]
sols = count(2475)
ans = len(sols)
assert ans == 65 and choices[1] == ans, ans          # correct_index 1
assert min(sols) == 3510 and max(sols) == 9974
assert 3510 - 1035 == 2475 and 9974 - 7499 == 2475

# example from the prompt
assert swap(3812) == 1238
assert 3812 - 1238 == 2574 == 99 * 26 and 38 - 12 == 26
assert 3812 == 38 * 100 + 12 and 1238 == 12 * 100 + 38
# general fact: difference is 99 * (front - back)
for n in range(1000, 10000):
    f, b = divmod(n, 100)
    assert n - (100 * b + f) == 99 * (f - b)
assert 99 * 25 == 2475
assert 99 - 25 == 74
assert 74 - 10 == 64 and 64 + 1 == 65
assert all(n // 100 == n % 100 + 25 for n in sols)
assert sorted(n % 100 for n in sols) == list(range(10, 75))
# solution 2: 90 two-digit numbers, top 25 can't be a back half
assert len(range(10, 100)) == 90 and 90 - 25 == 65
# fewer than seventy (hook)
assert ans < 70

# traps, as spoken
# 75: back half allowed from 00 -> 0..74
lead0 = [n for n in range(1000, 10000) if n - swap(n) == 2475]
assert len(lead0) == 75 == len(range(0, 75))
assert 3005 in lead0 and swap(3005) == 530 and 3005 - 530 == 2475
# 64: 74 - 10 with no +1
assert 74 - 10 == 64
# 74: back half counted from 1 to 74
assert len(range(1, 75)) == 74
assert swap(2803) == 328  # back half 03 -> new number starts with zero
# 90: every two-digit back half 10..99, ignoring front <= 99
assert len(range(10, 100)) == 90 and 80 + 25 == 105

# variant: gap 3168
v = count(3168)
assert 99 * 32 == 3168 and 99 - 32 == 67 and 67 - 10 == 57
assert len(v) == 58 == 57 + 1, len(v)
assert sorted(n % 100 for n in v) == list(range(10, 68))
# variant pre-pause: nothing to leak (no figure)
print("OK: answer", ans, "variant", len(v))
