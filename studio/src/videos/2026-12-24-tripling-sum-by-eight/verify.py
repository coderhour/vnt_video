"""2026-12-24-tripling-sum-by-eight (amc_practice_amc8_mixed_template:c1-338): 1+3+...+3^99 mod 8."""
choices = [0, 1, 2, 4, 6]; correct_index = 0
T = [3 ** k for k in range(100)]; ans = sum(T) % 8
assert ans == 0 == choices[correct_index] and len(T) == 100 == 1 + 99 and T[:4] == [1, 3, 9, 27]
R = [t % 8 for t in T]
assert R == [1, 3] * 50 and 9 == 8 + 1 and 27 == 24 + 3
assert all(R[i + 1] == 3 * R[i] % 8 for i in range(99))
pairs = [R[i] + R[i + 1] for i in range(0, 100, 2)]
assert pairs == [4] * 50 and sum(pairs) == 200 == 25 * 8
# solution 2
G = [T[i:i + 4] for i in range(0, 100, 4)]
assert len(G) == 25 and sum(G[0]) == 40 == 5 * 8 and 3 ** 4 == 81 and G[1] == [81 * t for t in G[0]]
assert sum(G[1]) == 81 * 40 and all(sum(g) % 40 == 0 for g in G)
# traps
assert sum(R[:2]) == choices[3] and 50 % 8 == choices[2] and 3 ** 100 % 8 == choices[1]
run = [sum(T[:n]) % 8 for n in range(1, 101)]
assert run == [1, 4, 5, 0] * 25 and choices[4] not in run
# variant
V = [5 ** k for k in range(21)]; W = [v % 8 for v in V]
assert len(V) == 21 == 2 * 10 + 1 and W == [1, 5] * 10 + [1] and 25 == 24 + 1
assert 10 * 6 == 60 and 60 % 8 == 4 and sum(V) % 8 == 4 + 1 == 5
print('ok', ans, sum(V) % 8)
