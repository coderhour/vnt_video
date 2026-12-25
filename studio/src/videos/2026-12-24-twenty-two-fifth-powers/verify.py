"""Verify 2026-12-24-twenty-two-fifth-powers (amc_practice_amc8_mock_test_template:c2-214)."""

# every spoken list / number below is built from the data and must appear in the captions
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: " | ".join(N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]) for s in N["scenes"]}
def said(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
def unsaid(scenes, *parts):
    for s in scenes:
        for p in parts:
            assert str(p) not in CAP[s], (s, p)

choices, correct_index = [0, 2, 3, 5, 9], 2
u = lambda n, p: sum(k ** p for k in range(1, n + 1)) % 10
assert u(22, 5) == choices[correct_index] == 3
said("question", ", ".join(map(str, choices[:-1])) + ", or " + str(choices[-1]), "22⁵")
assert 5_000_000 < 22 ** 5 < 6_000_000
# last-digit walks, as spoken
walk = lambda d: [pow(d, p) % 10 for p in range(1, 6)]
J = lambda L: ", ".join(map(str, L))
assert walk(2) == [2, 4, 8, 6, 2] and [2 ** p for p in range(1, 6)] == [2, 4, 8, 16, 32]
assert walk(7) == [7, 9, 3, 1, 7] and 7 * 7 == 49 and 9 * 7 % 10 == 3 and 3 * 7 % 10 == 1
for d in (3, 8, 4, 9): said("sol1-all", J(walk(d)))
assert [d for d in range(10) if len(set(walk(d))) == 1] == [0, 1, 5, 6]
said("sol1-all", "0, 1, 5 and 6 never change")
assert [d for d in range(10) if len(set(walk(d))) == 2] == [4, 9]
assert [d for d in range(10) if len(set(walk(d))) == 4] == [2, 3, 7, 8]
assert all(n ** 5 % 10 == n % 10 for n in range(1000))
# adding
T = sum(range(1, 23)); assert T == 253 == 11 * 23 and T % 10 == 3
assert all(k + 23 - k == 23 for k in range(1, 12)) and 1 + 22 == 2 + 21 == 23
said("sol1-add", T, "11 pairs", "11 × 23")
ten = sum(k % 10 for k in range(1, 11)); assert ten == 45 == sum(k % 10 for k in range(11, 21))
assert 2 * ten == 90 and u(20, 5) == 0
assert all((sum(range(a + 1, a + 21))) % 10 == 0 for a in range(100))   # full groups of twenty vanish
# traps, as spoken
assert u(20, 5) == choices[0]
assert u(10, 5) == ten % 10 == choices[3]
assert 22 ** 5 % 10 == choices[1]
assert u(22, 3) == choices[4] and 2 ** 3 == 8
# variant
assert u(28, 9) == 6 and 6 not in choices
assert all(n ** 9 % 10 == n % 10 for n in range(1000)) and all(n ** (p + 4) % 10 == n ** p % 10 for n in range(10) for p in range(1, 20))
assert u(20, 9) == 0 and [k % 10 for k in range(21, 29)] == list(range(1, 9)) and sum(range(1, 9)) == 36
said("variant-answer", 36, 6)
unsaid(["variant"], "6")
# last digits decide the last digit of a sum and of a product
assert all((a + b) % 10 == (a % 10 + b % 10) % 10 and a * b % 10 == (a % 10) * (b % 10) % 10 for a in range(60) for b in range(60))
said("sol2", "add up to 45", "45 + 45 = 90"); said("traps", "stopped at 20", "2³ = 8")
assert sum(range(1, 29)) % 10 == 6 and 9 == 1 + 4 + 4
print("answer", u(22, 5), "variant", u(28, 9), "all checks pass")
