"""Verify unknown-a-hundredth-power: bank number_theory c1-475."""
choices = [1, 2, 3, 4, 6]; correct_index = 3
def res(r, m, e): return {pow(x, e, m) for x in range(r, r + 60 * m, m)}
assert res(3, 7, 100) == {4} and choices[correct_index] == 4
def strip(r, m):
    out = [r % m]
    while out[-1] != 1: out.append(out[-1] * r % m)
    return out
S = strip(3, 7)
assert S == [3, 2, 6, 4, 5, 1] and len(S) == 6
steps = [(p, p * 3, p * 3 % 7) for p in S[:-1]]
assert steps == [(3, 9, 2), (2, 6, 6), (6, 18, 4), (4, 12, 5), (5, 15, 1)] and 1 * 3 == S[0]
assert [x for x in range(18) if x % 7 == 3] == [3, 10, 17]
assert 10 * 10 == 100 == 98 + 2 and 98 % 7 == 0
assert divmod(100, 6) == (16, 4) and 16 * 6 == 96 and S[4 - 1] == 4
# "by luck": step count and remainder agree at this spot only by coincidence
assert S[3] == 4 and any(r != i for i, r in enumerate(S, 1))
# solution 2
assert 100 == 2 * 50 and 9 % 7 == 2 and 2 ** 3 == 8 and 8 % 7 == 1 and divmod(50, 3) == (16, 2) and 2 * 2 == 4 == pow(2, 50, 7)
# traps
assert choices[0] == S[6 - 1] and choices[2] == S[0]
assert 100 % 7 == 2 and choices[1] == S[(100 % 7) - 1]
assert choices[4] == S[3 - 1]
# variant
T = strip(4, 9)
assert res(4, 9, 50) == {7} and T == [4, 7, 1] and 16 % 9 == 7 and 28 % 9 == 1 and divmod(50, 3) == (16, 2) and T[1] == 7
print("ok: 4 (D), variant 7")
