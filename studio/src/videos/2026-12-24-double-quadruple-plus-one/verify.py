"""Verify 2026-12-24-double-quadruple-plus-one: primes p with 2p+1 and 4p+1 both prime. Choices 3, 5, 8, 11, 14; correct_index 0."""
N = 200000
sv = bytearray([1]) * (4 * N + 2); sv[0] = sv[1] = 0
for i in range(2, int(len(sv) ** .5) + 1):
    if sv[i]: sv[i * i::i] = bytes(len(range(i * i, len(sv), i)))
P = [p for p in range(N) if sv[p]]; CH = [3, 5, 8, 11, 14]
good = [p for p in P if sv[2 * p + 1] and sv[4 * p + 1]]
assert good == [3] and sum(good) == CH[0]
# tests in solution 1: (2p+1, 4p+1) and which value knocks p out
T = {p: (2 * p + 1, 4 * p + 1) for p in (2, 3, 5, 7, 11)}
assert T == {2: (5, 9), 3: (7, 13), 5: (11, 21), 7: (15, 29), 11: (23, 45)} and 21 == 3 * 7
out = [next(v for v in T[p] if not sv[v]) for p in (2, 5, 7, 11)]
assert out == [9, 21, 15, 45] and all(v % 3 == 0 for v in out)
# remainders (a proof mod 3, plus sizes) and solution 2's identities
for p in P:
    if p % 3 == 1: assert (2 * p + 1) % 3 == 0 and 2 * p + 1 > 3 and (p - 1) % 3 == 0
    elif p % 3 == 2: assert (4 * p + 1) % 3 == 0 and 4 * p + 1 > 3 and (p + 1) % 3 == 0
    else: assert p == 3
    assert 2 * (p - 1) + 3 == 2 * p + 1 and 4 * (p + 1) - 3 == 4 * p + 1
assert all(2 * p + 1 >= 5 and 4 * p + 1 >= 5 for p in P)
assert [p for p in P if p % 3 == 0] == [3]
# traps
assert CH[2] == 3 + 5 and not sv[21] and CH[1] == 5 and CH[4] == 3 + 11 and not sv[45] and sv[23] and CH[3] == 11
# variant
v = [p for p in P if sv[2 * p - 1] and sv[4 * p - 1]]
assert v == [2, 3] and sum(v) == 5
assert (2 * 2 - 1, 4 * 2 - 1, 2 * 3 - 1, 4 * 3 - 1) == (3, 7, 5, 11)
assert min(p for p in P if p % 3 == 1) == 7 and all((4 * p - 1) % 3 == 0 for p in P if p % 3 == 1)
assert all((2 * p - 1) % 3 == 0 and (p == 2 or 2 * p - 1 > 3) for p in P if p % 3 == 2)
print('ok: 3 (A), variant 5')
