"""Verify 2026-12-01-frog-zigzag-hops (amc_practice_amc8_arithmetic_template:c1-773). Run: python3 verify.py"""
import json, subprocess

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_arithmetic_template:c1-773"], capture_output=True, text=True,
                              cwd="/home/brad/code/vnt_video").stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [9, 10, 11, 19, 20]


def landings(n_jumps):
    pos, out = 0, []
    for n in range(1, n_jumps + 1):
        pos += n if n % 2 else -n
        out.append(pos)
    return out  # out[n-1] = spot after jump n


L = landings(40)
below = [n for n in range(1, 41) if L[n - 1] < -10]
ans = len(below)
assert ans == 10 and choices[q["correct_index"]] == ans
assert below == list(range(22, 41, 2))

# question text: 1, then -1, then 2
assert L[:3] == [1, -1, 2]
# sol1 table: jumps 1..6
assert L[:6] == [1, -1, 2, -2, 3, -3]
# pair nets one step left (odd k then even k+1: k - (k+1) = -1)
assert all(n - (n + 1) == -1 for n in range(1, 40, 2))
# after jump 2, 4, 6: -1, -2, -3; after even jump: minus half the jump number
assert [L[1], L[3], L[5]] == [-1, -2, -3]
assert all(L[n - 1] == -n // 2 for n in range(2, 41, 2))
# after an odd jump: always positive
assert all(L[n - 1] > 0 for n in range(1, 41, 2))
assert all(L[n - 1] == (n + 1) // 2 for n in range(1, 41, 2))
# jump 20 lands on -10 (not counted); 22 on -11; 40 on -20
assert L[19] == -10 and L[21] == -11 and L[39] == -20
# 22 = 2*11, 40 = 2*20, count 11..20
assert 22 == 2 * 11 and 40 == 2 * 20 and len(range(11, 21)) == 10

# sol2: landing spots are 1..20 and -1..-20, each exactly once
assert sorted(L) == sorted(list(range(1, 21)) + list(range(-20, 0)))
assert len(set(L)) == 40
assert sorted(L[0::2]) == list(range(1, 21)) and sorted(L[1::2]) == list(range(-20, 0))
assert len([s for s in L if s < -10]) == 20 - 10 == 10

# traps
assert len([n for n in range(1, 41) if L[n - 1] <= -10]) == 11           # 11: counts jump 20 too
assert len(range(2, 41, 2)) == 20                                        # 20: every even jump
assert sorted(L[n - 1] for n in range(2, 21, 2)) == list(range(-10, 0))  # first ten even jumps reach -1..-10
assert len(range(22, 41)) == 19                                          # 19: every jump 22..40, odd ones too
assert all(L[n - 1] > 0 for n in range(23, 40, 2))                       # those odd ones land on the right
assert 40 - 22 == 18 and 18 // 2 == 9 and 9 + 1 == 10                    # 9: gaps, forgot +1

# variant: 50 jumps, how many land on a number greater than 7?
V = landings(50)
vans = len([s for s in V if s > 7])
assert vans == 18
assert all(V[n - 1] < 0 for n in range(2, 51, 2))                        # even jumps negative
assert V[0] == 1 and V[2] == 2 and V[4] == 3                             # jump 1 -> 1, 3 -> 2, 5 -> 3
assert all(V[n - 1] == (n + 1) // 2 for n in range(1, 50, 2))            # add one, then halve
assert V[12] == 7 and V[14] == 8 and V[48] == 25                         # 13 -> 7, 15 -> 8, 49 -> 25
assert 25 - 7 == 18
assert len([s for s in V if s >= 7]) == 19                               # trap: counting the landing on 7

print("answer", ans, "(choice", "ABCDE"[q["correct_index"]] + ")", "variant", vans, "- all checks pass")
