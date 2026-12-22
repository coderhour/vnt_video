"""Checks for amc_practice_amc10_mixed_template:c4-081 (strictly decreasing digits, divisible by 9, < 10000)."""
from itertools import combinations as C


def falling(n):
    s = str(n)
    return all(a > b for a, b in zip(s, s[1:]))


def brute(limit):
    return [n for n in range(1, limit) if n % 9 == 0 and falling(n)]


# --- Main answer (brute force) ---
ans = brute(10000)
assert len(ans) == 44
choices = [29, 36, 40, 44, 48]
assert choices.index(44) == 3  # bank correct_index = 3 (D)

by_len = {k: [n for n in ans if len(str(n)) == k] for k in range(1, 5)}
assert [len(by_len[k]) for k in range(1, 5)] == [1, 5, 14, 24]
assert by_len[1] == [9]
assert sorted(by_len[2]) == [54, 63, 72, 81, 90]

# --- Solution 1: list by length ---
three_sum9 = [810, 720, 630, 540, 621, 531, 432]
three_sum18 = [981, 972, 963, 954, 873, 864, 765]
assert sorted(three_sum9 + three_sum18) == sorted(by_len[3])
assert all(sum(map(int, str(n))) == 9 for n in three_sum9)
assert all(sum(map(int, str(n))) == 18 for n in three_sum18)
assert 9 + 8 + 7 < 27  # 3 digits can't reach 27
assert 9 + 8 + 7 + 6 == 30  # 4 digits can't reach 36

four_sum9 = [6210, 5310, 4320]
four_sum27 = [9873, 9864, 9765]
four_sum18 = {
    9: [9810, 9720, 9630, 9540, 9621, 9531, 9432],
    8: [8730, 8640, 8721, 8631, 8541, 8532],
    7: [7650, 7641, 7632, 7542],
    6: [6543],
}
assert 5 + 4 + 3 + 2 == 14  # a number starting with 5 or less can't reach 18
assert [9000 + n for n in three_sum9] == four_sum18[9]  # "our seven sum-nine triples from before"
all18 = [n for v in four_sum18.values() for n in v]
assert all(sum(map(int, str(n))) == 18 for n in all18) and len(all18) == 18
assert all(sum(map(int, str(n))) == 9 for n in four_sum9)
assert all(sum(map(int, str(n))) == 27 for n in four_sum27)
assert sorted(four_sum9 + all18 + four_sum27) == sorted(by_len[4])
assert 1 + 5 + 14 + 24 == 44

# --- Solution 2: free digits 0 and 9, cores from 1..8 ---
cores = {k: [s for s in C(range(1, 9), k) if sum(s) % 9 == 0] for k in range(0, 5)}
assert {k: len(v) for k, v in cores.items()} == {0: 1, 1: 0, 2: 4, 3: 6, 4: 8}
assert cores[2] == [(1, 8), (2, 7), (3, 6), (4, 5)]
assert sorted(cores[3]) == sorted([(1, 2, 6), (1, 3, 5), (2, 3, 4), (3, 7, 8), (4, 6, 8), (5, 6, 7)])
assert 8 + 7 + 6 + 5 == 26  # core can't reach 27
assert (8, 7, 2, 1)[::-1] in cores[4] and (3, 4, 5, 6) in cores[4]


def build(max_len):
    nums = set()
    for k in range(0, 6):
        for core in C(range(1, 9), k):
            if sum(core) % 9:
                continue
            for extra in [(), (0,), (9,), (0, 9)]:
                digs = sorted(core + extra, reverse=True)
                if not digs or digs == [0] or len(digs) > max_len:
                    continue
                nums.add(int("".join(map(str, digs))))
    return sorted(nums)


assert build(4) == ans
ways = {0: 2, 2: 4, 3: 3, 4: 1}  # empty core: 9 and 90
assert sum(len(cores[k]) * w for k, w in ways.items()) == 2 + 16 + 18 + 8 == 44

# --- Traps ---
with0 = [n for n in ans if "0" in str(n)]
assert len(with0) == 15 and all(str(n).endswith("0") for n in with0)
assert 44 - 15 == 29  # A: never use zero
skipped_B = [n for n in by_len[4] if "0" not in str(n) and "9" not in str(n)]
assert len(skipped_B) == 8 and 8721 in skipped_B and 44 - 8 == 36  # B
lost_C = [n for n in ans if "0" in str(n) and "9" in str(n) and len(str(n)) == 4]
assert sorted(lost_C) == [9540, 9630, 9720, 9810] and 44 - 4 == 40  # C
assert 48 > 44  # E: too many

# --- Variant: allow five digits (under 100000) ---
var = brute(100000)
assert len(var) == 72
assert build(5) == var
cores5 = [s for s in C(range(1, 9), 5) if sum(s) % 9 == 0]
assert sum(range(1, 9)) == 36
left_out = sorted(tuple(sorted(set(range(1, 9)) - set(s))) for s in cores5)
assert left_out == sorted(cores[3])  # leave out a sum-9 or sum-18 triple
assert len(cores5) == 6
assert 2 + 4 * 4 + 6 * 4 + 8 * 3 + 6 == 72

# Thumb / intro example: 954 is falling and 9 divides it
assert falling(954) and 954 % 9 == 0
print("all checks pass: answer 44 (D), variant 72")
