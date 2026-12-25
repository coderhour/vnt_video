"""7, 11, 15, 19, ...: sum of terms < 500 that are multiples of 3."""
import json, math, re
_b, _q = "amc_practice_amc8_mock_test_template:c2-756".split(":")
Q = next(q for q in json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{_b}.json"))["questions"] if q["id"] == _q)
CH = [int(re.search(r"\d+", c)[0]) for c in Q["choices"]]
ANS = CH[Q["correct_index"]]
T = [t for t in range(7, 500, 4) if t % 3 == 0]
assert T[:3] == [15, 27, 39] and T[-1] == 495 and {b-a for a, b in zip(T, T[1:])} == {12} and T[-1] + 12 == 507 > 500
assert sum(T) == 10455 == ANS and Q["correct_index"] == 1 and CH == [10200, 10455, 10710, 10965, 20910]
assert [(t, t % 3 == 0) for t in range(7, 28, 4)] == [(7, False), (11, False), (15, True), (19, False), (23, False), (27, True)]
assert all((m+4) % 3 and (m+8) % 3 and (m+12) % 3 == 0 for m in range(0, 600, 3))
n = len(T)
assert n == 41 and 40*12 == 480 and 15 + 480 == 495
assert 15 + 495 == 510 and 510 // 2 == 255 and 41*255 == ANS
# solution 2
assert T[1] + T[-2] == 27 + 483 == 510 and all(a+b == 510 for a, b in zip(T, T[::-1])) and T[20] == 255
assert 41 == 2*20 + 1 and 20*510 == 10200 and 10200 + 255 == ANS
# traps
assert [40*255, 42*255, 43*255, 41*510] == [CH[0], CH[2], CH[3], CH[4]]
# variant: 8, 13, 18, 23, ... < 200, multiples of 4
V = [t for t in range(8, 200, 5) if t % 4 == 0]
assert V[:2] == [8, 28] and V[-1] == 188 and V[-1] + 20 > 200 and {b-a for a, b in zip(V, V[1:])} == {20}
assert len(V) == 10 and 8 + 9*20 == 188 and 8 + 188 == 196 and 196 // 2 == 98 and sum(V) == 980 == 10*98
assert 500 - 15 == 485 and 485 // 12 == 40
assert [t for t in (8, 13, 18, 23, 28) if t % 4 == 0] == [8, 28] and len(V) - 1 == 9 and 9*20 == 180 and 188 + 20 == 208
print("OK: 10455 (index 1), variant 980")
