"""amc_practice_amc8_mock_test_template:c2-838: how many of 1..49 are a sum of >= 2 consecutive positive whole numbers? 43 (C)."""
def runs(n):
    out = []
    for L in range(2, n + 1):
        rest = n - L * (L - 1) // 2
        if rest < L: break
        if rest % L == 0: out.append((rest // L, L))
    return out
assert all(sum(range(a, a + L)) == n for n in range(1, 201) for a, L in runs(n))
# independent brute force
B = {sum(range(a, b + 1)) for a in range(1, 201) for b in range(a + 1, 202)}
assert all((n in B) == bool(runs(n)) for n in range(1, 201))
odd = lambda n: n if n % 2 else odd(n // 2)

fails = [n for n in range(1, 50) if n not in B]
choices, correct_index = [41, 42, 43, 44, 45], 2
assert fails == [1, 2, 4, 8, 16, 32] and len(fails) == 6 and 49 - 6 == 43 == choices[correct_index]

# solution 1: the board
seen, new, sums = set(), {}, {}
for L in range(2, 11):
    sums[L] = [s for s in (L * a + L * (L - 1) // 2 for a in range(1, 50)) if s <= 49]
    new[L] = sorted(set(sums[L]) - seen); seen |= set(sums[L])
    print(L, 'sums', sums[L], 'new', new[L])
assert 1 + 2 == 3 and 2 + 3 == 5 and new[2] == list(range(3, 50, 2)) and len(new[2]) == 24
assert sums[3] == list(range(6, 50, 3)) and len(new[3]) == 8 and all(n % 2 == 0 for n in new[3])
assert sums[4][0] == 10 and sums[4][1] == 14 and len(new[4]) == 7 == len([10, 14, 22, 26, 34, 38, 46]) and new[4] == [10, 14, 22, 26, 34, 38, 46]
assert sums[5][0] == 15 and sums[5][-1] == 45 and new[5] == [20, 40]
assert all(s % 2 for s in sums[6]) and new[6] == []
assert new[7] == [28] and sum(range(1, 8)) == 28 and new[8] == [44] and sum(range(2, 10)) == 44
assert sums[9] == [45] and new[9] == [] and sums[10] == [] and sum(range(1, 11)) == 55
assert sorted(set(range(1, 50)) - seen) == fails and sum(map(len, new.values())) == 43

# solution 2: blocks and the odd factor rule
assert 4 + 5 + 6 == 3 * 5 == 15 and 2 + 5 == 3 + 4 == 7
for n in range(1, 201):
    assert (n in B) == (odd(n) > 1)                       # fails <=> power of two <=> only odd factor is 1
    for a, L in runs(n):
        f = L if L % 2 else 2 * a + L - 1                 # the length, or the pair sum
        assert f % 2 and f > 1 and n % f == 0
    m = odd(n)                                            # the build works for every other number
    if m > 1:
        q = n // m; h = (m - 1) // 2
        run = range(q - h, q + h + 1) if q > h else range(h + 1 - q, h + q + 1)
        assert run[0] >= 1 and len(run) >= 2 and sum(run) == n
assert 18 == 3 * 6 == 5 + 6 + 7 and 44 == 4 * 11 and 4 - 5 < 1
assert [2 + 9, 3 + 8, 4 + 7, 5 + 6] == [11] * 4 and sum(range(2, 10)) == 44

# traps, as spoken
assert 49 - len([n for n in fails if n != 1]) == 44       # D: 1 left out of the fails
assert 49 - len([n for n in fails if n not in (1, 2)]) == 45 and min(B) == 3   # E: 1 and 2 forgotten
assert 49 - len(fails + [64]) == 42 and 64 > 49           # B: 64 crossed out too
six = set().union(*(sums[L] for L in range(2, 7)))        # A: stopped at runs of six
assert len(six) == 41 and sorted(set(range(1, 50)) - six - set(fails)) == [28, 44]

# variant 1..200
vf = [n for n in range(1, 201) if n not in B]
assert vf == [1, 2, 4, 8, 16, 32, 64, 128] and len(vf) == 8 and 200 - 8 == 192
print('OK: 43 (C), variant 192')
