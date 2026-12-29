"""6..14 consecutive pages with sum 264 (amc8 number theory c1-917). Every number the narration says."""
runs = lambda S, lo=6, hi=14: [(s, n) for n in range(lo, hi + 1) for s in range(1, S + 1) if sum(range(s, s + n)) == S]
CH = [19, 21, 24, 29, 87]
assert runs(264) == [(19, 11)] and CH[0] == 19
assert sum((7, 8, 9)) == 24 == 3 * 8 and 264 == 8 * 3 * 11
odd = (7, 9, 11, 13)
assert [n for n in odd if 264 % n == 0] == [11] and 264 // 11 == 24 and 24 - 5 == 19 and list(range(19, 30))[5] == 24
for n in range(6, 15, 2):                                   # even counts: equal pairs, odd pair sum
    for s in range(1, 60): r = list(range(s, s + n)); assert len({r[i] + r[-1 - i] for i in range(n // 2)}) == 1 and (r[0] + r[-1]) % 2 == 1
assert {n: 264 // (n // 2) for n in range(6, 15, 2) if 264 % (n // 2) == 0} == {6: 88, 8: 66, 12: 44} and 264 % 5 and 264 % 7
# solution 2
left = {n: 264 - sum(range(1, n)) for n in range(6, 15)}
assert sum(range(1, 6)) == 15 and left[6] == 249 and 249 % 6 and [n for n in left if left[n] % n == 0] == [11]
assert sum(range(1, 11)) == 55 and left[11] == 209 == 11 * 19
# traps
assert range(19, 30)[5] == 24 == CH[2] and range(19, 30)[-1] == 29 == CH[3] and runs(264, 3, 3) == [(CH[4], 3)] and CH[1] == 21 and sum(range(21, 31)) == 255 and sum(range(21, 32)) == 286
# variant
assert runs(172) == [(18, 8)] and 172 == 4 * 43 and all(172 % n for n in odd) and [p for p in range(3, 8) if 172 % p == 0] == [4]
assert 18 + 25 == 43 and 25 - 18 == 7 and 43 - 7 == 36 and 36 // 2 == 18
# without the 6-to-14 condition 264 has two more runs, so the condition must be on screen; 172 has only one run of 2+ pages
assert runs(264, 2, 264) == [(87, 3), (19, 11), (9, 16)] and runs(172, 2, 172) == [(18, 8)]
# solution 2's table: 264 - extras = what's left, the count divides it only for 11
assert [(n, 264 - left[n], left[n]) for n in range(7, 15)] == [(7, 21, 243), (8, 28, 236), (9, 36, 228), (10, 45, 219), (11, 55, 209), (12, 66, 198), (13, 78, 186), (14, 91, 173)]
print('ok: 19 (A); variant 18')
