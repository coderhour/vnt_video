"""Verify amc_practice_amc8_number_theory_template:c1-091 (rising 3-digit numbers divisible by 8) and every spoken number."""
import json, subprocess

rise = lambda n: (lambda s: s[0] < s[1] < s[2])(str(n))
R = [n for n in range(100, 1000) if rise(n)]
ans = [n for n in R if n % 8 == 0]
assert ans == [128, 136, 168, 248, 256, 368, 456, 568], ans
ANSWER = len(ans)
assert ANSWER == 8

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_number_theory_template:c1-091"], capture_output=True, text=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [6, 7, 8, 9, 10] and choices[q["correct_index"]] == ANSWER and q["correct_index"] == 2

# asked: no repeats, no zero in any rising 3-digit number
assert all(len(set(str(n))) == 3 and "0" not in str(n) for n in R)
assert rise(158) and 158 % 8 != 0  # example rises but is NOT a multiple of 8 (don't present it as one)

# Solution 1: by hundreds digit
assert min(n for n in R if n // 100 == 1) == 123 and 128 == next(m for m in range(123, 200) if m % 8 == 0)
ones = list(range(128, 200, 8))
assert ones == [128, 136, 144, 152, 160, 168, 176, 184, 192]
status = {n: rise(n) for n in ones}
assert status[128] and status[136] and not status[144] and str(144).count("4") == 2
for n in (152, 160, 176, 184, 192):  # "go down at the end": middle digit > last
    s = str(n); assert s[0] < s[1] and s[1] > s[2], n
assert status[168] and sum(status.values()) == 3
rng = {h: (min(n for n in R if n // 100 == h), max(n for n in R if n // 100 == h)) for h in range(1, 8)}
assert rng[2] == (234, 289) and rng[3] == (345, 389) and rng[4] == (456, 489) and rng[5] == (567, 589)
per = {h: [n for n in ans if n // 100 == h] for h in range(1, 8)}
assert per[2] == [248, 256] and per[3] == [368] and per[4] == [456] and per[5] == [568]
assert [n for n in R if n // 100 in (6, 7)] == [678, 679, 689, 789] and per[6] == per[7] == []
assert 3 + 2 + 1 + 1 + 1 == ANSWER

# Solution 2: endings
assert all(n % 4 == 0 for n in ans)
assert all((n % 4 == 0) == ((n % 100) % 4 == 0) for n in range(100, 1000))  # rule for 4
endings = [e for e in range(10, 100) if e % 4 == 0 and str(e)[0] < str(e)[1] and "0" not in str(e)]
assert endings == [12, 16, 24, 28, 36, 48, 56, 68], endings
assert [e for e in endings if e // 10 >= 2] == [24, 28, 36, 48, 56, 68]  # 12, 16: front digit would need to be < 1
assert 200 == 25 * 8 and all((d * 100) % 8 == 0 for d in (2, 4, 6, 8))
assert 100 == 96 + 4 and 96 % 8 == 0 and all((d * 100) % 8 == 4 for d in (1, 3, 5, 7, 9))
assert [e for e in (24, 28, 36, 48, 56, 68) if e % 8 == 0] == [24, 48, 56]
assert [e for e in (24, 28, 36, 48, 56, 68) if e % 8 == 4] == [28, 36, 68]
fill = {e: [a for a in range(1, e // 10) if (a % 2 == 0) == (e % 8 == 0)] for e in (24, 28, 36, 48, 56, 68)}
assert fill == {24: [], 28: [1], 36: [1], 48: [2], 56: [2, 4], 68: [1, 3, 5]}, fill
assert sorted(100 * a + e for e, A in fill.items() for a in A) == ans
assert 0 + 1 + 2 + 1 + 1 + 3 == ANSWER
# recap rule: for any 3-digit number, 8 | n iff ending multiple of 4 and parity of hundreds matches
for n in range(100, 1000):
    a, e = n // 100, n % 100
    assert (n % 8 == 0) == (e % 4 == 0 and ((a % 2 == 0) == (e % 8 == 0)))

# Traps (hypothetical stories, worded "That's what you'd get if you...")
assert len(per[1]) + len(per[2]) + len(per[3]) == 6                 # A: stopped after hundreds digit 3
assert ANSWER - 1 == 7 and 168 in ans                                # B: skipped 168 (right after 152, 160 that go down)
assert 144 % 8 == 0 and not rise(144) and ANSWER + 1 == 9            # D: let in 144
for n in (184, 296):                                                 # E: let in 184 and 296: up, then down
    s = str(n); assert n % 8 == 0 and s[0] < s[1] > s[2]
assert ANSWER + 2 == 10

# Variant: rising 3-digit numbers divisible by 4
var = [n for n in R if n % 4 == 0]
VAR = len(var)
assert VAR == 16
assert 100 == 25 * 4
cnt = {e: len([a for a in range(1, e // 10)]) for e in (24, 28, 36, 48, 56, 68)}
assert cnt == {24: 1, 28: 1, 36: 2, 48: 3, 56: 4, 68: 5} and 1 + 1 + 2 + 3 + 4 + 5 == VAR
assert sorted(100 * a + e for e in cnt for a in range(1, e // 10)) == var

print("OK: answer", ANSWER, "(choice C), variant", VAR)
