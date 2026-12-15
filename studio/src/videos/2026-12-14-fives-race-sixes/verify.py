"""verify.py for 2026-12-14-fives-race-sixes (amc_practice_amc8_number_theory_template:c1-826)."""
choices = [14, 80, 85, 86, 100]
correct_index = 3

def score(N, a):
    return sum(1 for x in range(1, N + 1) if x % a == 0)

# main question: brute force
good = [N for N in range(1, 101) if score(N, 5) > score(N, 6)]
ties = [N for N in range(1, 101) if score(N, 5) == score(N, 6)]
behind = [N for N in range(1, 101) if score(N, 5) < score(N, 6)]
assert behind == []                      # fives never trail
assert len(good) == 86 and choices[correct_index] == 86
assert ties == [1, 2, 3, 4, 6, 7, 8, 9, 12, 13, 14, 18, 19, 24], ties
assert len(ties) == 14 and 4 + 4 + 3 + 2 + 1 == 14 and 100 - 14 == 86

# race lines (sol1)
assert score(4, 5) == 0 == score(4, 6)
assert (score(5, 5), score(5, 6)) == (1, 0)
assert all(score(n, 5) == score(n, 6) == 1 for n in range(6, 10))
assert (score(10, 5), score(10, 6)) == (2, 1)
assert all(score(n, 5) == score(n, 6) == 2 for n in range(12, 15))
assert (score(15, 5), score(15, 6)) == (3, 2)
assert all(score(n, 5) == score(n, 6) == 3 for n in (18, 19))
assert (score(20, 5), score(20, 6)) == (4, 3)
assert score(24, 5) == score(24, 6) == 4 and (score(25, 5), score(25, 6)) == (5, 4)
assert (score(30, 5), score(30, 6)) == (6, 5)
assert all(score(n, 5) > score(n, 6) for n in range(25, 101))

# sol2: gap k between k-th six (6k) and k-th five (5k); tie window 6k..5k+4 has 5-k numbers
for k in range(1, 6):
    window = [n for n in range(6 * k, 5 * k + 5)]
    assert window == [n for n in ties if 6 * k <= n < 6 * (k + 1)], k
    assert len(window) == 5 - k
assert 18 - 15 == 3 and 24 - 20 == 4 and 5 * 4 == 20
for k in range(5, 20):  # from the 5th six score on, fives score first (5k+5 <= 6k)
    assert 5 * k + 5 <= 6 * k

# traps as spoken
assert 100 - 15 == 85 and 30 not in ties          # 85: also took away thirty (score 6 to 5)
assert 5 * 4 == 20 and 100 - 20 == 80            # 80: five tie runs of four each
assert score(1, 5) == score(1, 6) == 0            # 100: N=1 is a tie

# variant: fours vs fives, N from 1 to 50
v_ties = [N for N in range(1, 51) if score(N, 4) == score(N, 5)]
v_good = [N for N in range(1, 51) if score(N, 4) > score(N, 5)]
assert all(score(N, 4) >= score(N, 5) for N in range(1, 51))
assert v_ties == [1, 2, 3, 5, 6, 7, 10, 11, 15], v_ties
assert 3 + 3 + 2 + 1 == 9 and len(v_good) == 41 and 50 - 9 == 41
assert (score(20, 4), score(20, 5)) == (5, 4)
assert score(8, 4) == 2 and score(7, 4) == 1 and score(5, 5) == 1
print("all checks pass: answer 86, variant 41")
