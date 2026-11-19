"""Verify 2026-11-18-letter-runs (amc_practice_amc8_mock_test_template:c2-746).

Kai writes A once, B twice, C three times, D four, E five, A six, ... (run n has n letters,
letter of run n = "ABCDE"[(n-1) % 5]). How many of the first 200 letters are A?
"""

LETTERS = "ABCDE"
CHOICES = [18, 30, 34, 40, 55]
CORRECT_INDEX = 2


def stream(limit):
    s, n = [], 1
    while len(s) < limit:
        s += [LETTERS[(n - 1) % 5]] * n
        n += 1
    return s[:limit]


def run_letter(n):
    return LETTERS[(n - 1) % 5]


def run_span(n):
    """first and last letter position (1-based) of run n"""
    end = n * (n + 1) // 2
    return end - n + 1, end


s200 = stream(200)
answer = s200.count("A")
assert answer == 34 and CHOICES[CORRECT_INDEX] == answer
assert s200[199] == "E"

# question text check
assert "".join(stream(21)) == "ABBCCCDDDDEEEEEAAAAAA"

# Solution 1: running totals
totals = [n * (n + 1) // 2 for n in range(1, 22)]
assert totals[:5] == [1, 3, 6, 10, 15]
assert sum(range(1, 20)) == 190 == 9 * 20 + 10          # pairing: nine pairs of twenty + middle ten
assert totals[19] == 210                                  # run twenty ends at 210
assert run_span(20) == (191, 210) and run_letter(20) == "E"
assert [n for n in range(1, 22) if run_letter(n) == "A"] == [1, 6, 11, 16, 21]
assert [n for n in range(1, 21) if run_letter(n) == "E"] == [5, 10, 15, 20]
assert 1 + 6 + 11 + 16 == 34
assert run_span(21) == (211, 231)                         # run 21 starts too late

# Solution 2: rounds of five runs
rounds = [sum(range(5 * k + 1, 5 * k + 6)) for k in range(4)]
assert rounds == [15, 40, 65, 90]
assert rounds[1] - rounds[0] == 25 == 5 * 5
cum = [sum(rounds[:i + 1]) for i in range(4)]
assert cum == [15, 55, 120, 210]
assert run_span(16) == (121, 136) and 120 + 16 == 136
# A is the first (shortest) run of every round, including the partial round 4
for k in range(4):
    runs = range(5 * k + 1, 5 * k + 6)
    assert run_letter(min(runs)) == "A"

# Traps
assert 1 + 6 + 11 == 18                                   # A: dropped the A run of sixteen
assert 5 + 10 + 15 == 30 and run_span(20)[1] > 200        # B: one slip - runs 5,10,15 (multiples of five) taken as A runs, and run 20 (cut by the stop) skipped entirely
assert [run_letter(n) for n in (5, 10, 15)] == ["E"] * 3
assert 200 // 5 == 40 and 200 % 5 == 0                    # D: fair share
# A's share of letters is the smallest in every round (so below fair share)
counts = {c: s200.count(c) for c in LETTERS}
assert counts["A"] == min(counts.values()) and counts["A"] < 40
assert 34 + 21 == 55                                      # E: adds run 21
assert stream(231).count("A") == 55

# Variant: how many of the first 180 letters are D?
s180 = stream(180)
v = s180.count("D")
assert [n for n in range(1, 21) if run_letter(n) == "D"] == [4, 9, 14, 19]
assert 120 + 16 + 17 + 18 == 171
assert run_span(19) == (172, 190)
assert 180 - 171 == 9
assert v == 4 + 9 + 14 + 9 == 36
assert v not in CHOICES

print("answer:", answer, "(choice C)")
print("letter counts in first 200:", counts)
print("variant (D's in first 180):", v)
print("all checks pass")
