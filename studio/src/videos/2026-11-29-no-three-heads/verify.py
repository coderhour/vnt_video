"""Verify every number in 2026-11-29-no-three-heads (bank amc_practice_amc8_counting_template:c1-706).

Q: a coin is flipped 8 times; how many lists never have three heads in a row?
Choices 81, 128, 144, 149, 256; correct_index 3 -> 149.
Variant: 6 flips, never FOUR heads in a row -> 56.
"""
from itertools import product
from math import comb

CHOICES = [81, 128, 144, 149, 256]
CORRECT_INDEX = 3


def lists(n):
    return [''.join(p) for p in product('HT', repeat=n)]


def good(n, k=3):
    return [s for s in lists(n) if 'H' * k not in s]


# --- answer, brute force
ans = len(good(8))
assert ans == 149 == CHOICES[CORRECT_INDEX]

# --- Solution 1: streak table (ends in T / one H / two H), as spoken
def streak_rows(n_max, k=3):
    """row[n] = counts of good lists of length n by trailing-heads streak 0..k-1 (brute force)."""
    rows = {}
    for n in range(1, n_max + 1):
        c = [0] * k
        for s in good(n, k):
            t = len(s) - len(s.rstrip('H'))
            c[t] += 1
        rows[n] = c
    return rows

rows = streak_rows(8)
spoken = {1: [1, 1, 0], 2: [2, 1, 1], 3: [4, 2, 1], 4: [7, 4, 2], 5: [13, 7, 4],
          6: [24, 13, 7], 7: [44, 24, 13], 8: [81, 44, 24]}
assert rows == spoken, rows
totals = {n: sum(r) for n, r in rows.items()}
assert [totals[n] for n in range(1, 9)] == [2, 4, 7, 13, 24, 44, 81, 149]
# column rules (add T to any good list; add H shifts the streak; HH + H is thrown out)
for n in range(2, 9):
    assert rows[n][0] == totals[n - 1]
    assert rows[n][1] == rows[n - 1][0]
    assert rows[n][2] == rows[n - 1][1]
# 3 flips: only HHH is gone
assert set(lists(3)) - set(good(3)) == {'HHH'}
# shortcut: from four flips on, each total = sum of the three totals before it; "13 = 7 + 4 + 2"
for n in range(4, 9):
    assert totals[n] == totals[n - 1] + totals[n - 2] + totals[n - 3]
assert 13 == 7 + 4 + 2
# sample row shown in 'asked' scene is a good list
assert 'HHH' not in 'HTTHHTHT'

# --- Solution 2: tails and gaps (each gap holds 0, 1 or 2 heads)
def gap_ways(gaps, heads, cap=2):
    return sum(1 for p in product(range(cap + 1), repeat=gaps) if sum(p) == heads)

by_tails = {}
for t in range(0, 9):
    by_tails[t] = gap_ways(t + 1, 8 - t)
    # brute-force cross-check
    assert by_tails[t] == sum(1 for s in good(8) if s.count('T') == t)
assert by_tails == {8: 1, 7: 8, 6: 28, 5: 50, 4: 45, 3: 16, 2: 1, 1: 0, 0: 0}, by_tails
# spoken breakdowns
assert comb(7, 2) == 21 and 7 == 7 and 21 + 7 == 28                     # 6 tails: 7 gaps, 2 heads
assert comb(6, 3) == 20 and 6 * 5 == 30 and 20 + 30 == 50                # 5 tails: 6 gaps, 3 heads
assert comb(5, 4) == 5 and 5 * comb(4, 2) == 30 and comb(5, 2) == 10 and 5 + 30 + 10 == 45  # 4 tails
assert comb(4, 2) * 2 == 12 and 4 == 4 and 12 + 4 == 16                  # 3 tails: two pairs+single / pair+3 singles
assert gap_ways(3, 6) == 1 and gap_ways(2, 7) == 0                       # 2 tails: 2,2,2; 1 tail: impossible
assert 1 + 8 + 28 + 50 + 45 + 16 + 1 == 149

# --- traps
assert 2 ** 8 == 256 == CHOICES[4]                 # ignore the rule
assert totals[7] == 81 == CHOICES[0]                # one row too early (7 flips)
assert 256 // 2 == 128 == CHOICES[1]                # "rule cuts out half" (story, worded 'what you'd get if')
bad = [s for s in lists(8) if 'HHH' in s]
assert len(bad) == 107 and 256 - 107 == 149
# 144 story: count bad lists by where HHH starts; start at flip 1: rest free 2^5 = 32;
# start at flip 2..6: a tail just before, other 4 flips free: 16 each, 5 spots -> 112; 256 - 112 = 144
assert 2 ** 5 == 32 and 2 ** 4 == 16 and 32 + 5 * 16 == 112 and 256 - 112 == 144 == CHOICES[2]
# the multiset that story counts: each bad list once per "start of a run of 3+" (start=1 or preceded by T)
counted = 0
twice = []
for s in bad:
    m = sum(1 for i in range(6) if s[i:i + 3] == 'HHH' and (i == 0 or s[i - 1] == 'T'))
    assert m in (1, 2)
    counted += m
    if m == 2:
        twice.append(s)
assert counted == 112 and len(twice) == 5 and 112 - 5 == 107
assert 'HHHTHHHT' in twice
print('counted twice:', twice)

# --- variant: 6 flips, never four heads in a row
v = len(good(6, 4))
assert v == 56
vrows = streak_rows(6, 4)
vt = {n: sum(r) for n, r in vrows.items()}
assert [vt[n] for n in range(1, 7)] == [2, 4, 8, 15, 29, 56]
assert set(lists(4)) - set(good(4, 4)) == {'HHHH'}
assert vrows[5] == [15, 8, 4, 2] and 15 + 8 + 4 + 2 == 29
assert vrows[6] == [29, 15, 8, 4] and 29 + 15 + 8 + 4 == 56
assert v not in CHOICES

print('answer', ans, '| variant', v, '| all checks pass')
