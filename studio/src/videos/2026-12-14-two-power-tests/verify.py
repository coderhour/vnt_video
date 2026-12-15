"""Verify 2026-12-14-two-power-tests (amc_practice_amc8_mixed_template:c1-349). Run: python3 verify.py"""
import json, os, re
from math import gcd

# ---- main question: brute force with exact big integers
good = [n for n in range(1, 101) if (2**n - 1) % 7 == 0 and (3**n - 1) % 11 == 0]
choices = [3, 6, 7, 20, 33]
correct_index = 1
assert len(good) == 6 == choices[correct_index], good
assert good == [15, 30, 45, 60, 75, 90]
assert 105 > 100

# hook: 2^100 - 1 is NOT a multiple of 7 (100 = 99 + 1, loop lands on 2)
assert pow(2, 100, 7) == 2 and (2**100 - 1) % 7 != 0 and 99 % 3 == 0
# asked: 2^100 has 31 digits
assert len(str(2**100)) == 31

# sol1: remainders of 2^n mod 7 -> 2, 4, 1 loop (doubling rule)
r7 = [pow(2, n, 7) for n in range(1, 10)]
assert r7 == [2, 4, 1] * 3
assert 8 == 7 + 1 and 4 * 2 == 8 and 1 * 2 == 2 and 2 * 2 == 4
assert [n for n in range(1, 101) if (2**n - 1) % 7 == 0] == list(range(3, 101, 3))
# sol1: 3^n mod 11 -> 3, 9, 5, 4, 1 (3*9=27 leaves 5; 5*3=15 leaves 4; 4*3=12 leaves 1)
r11 = [pow(3, n, 11) for n in range(1, 11)]
assert r11 == [3, 9, 5, 4, 1] * 2
assert 27 % 11 == 5 and 15 % 11 == 4 and 12 % 11 == 1 and 3 * 9 == 27 and 5 * 3 == 15 and 4 * 3 == 12
assert [n for n in range(1, 101) if (3**n - 1) % 11 == 0] == list(range(5, 101, 5))
assert gcd(3, 5) == 1 and 3 * 5 == 15

# sol2: pair clock (rem mod 7, rem mod 11) for n = 1..15; first (1, 1) at n = 15; n=1 -> (2,3), n=2 -> (4,9)
pairs = [(pow(2, n, 7), pow(3, n, 11)) for n in range(1, 31)]
assert pairs[0] == (2, 3) and pairs[1] == (4, 9)
assert [i + 1 for i, p in enumerate(pairs) if p == (1, 1)] == [15, 30]
assert pairs[:15] == pairs[15:30]

# traps
assert len(range(3, 101, 3)) == 33          # 7-rule alone (choice_notes)
assert len(range(5, 101, 5)) == 20          # 11-rule alone (choice_notes)
assert len(range(0, 101, 15)) == 7          # "That's what you'd get if you counted zero"
from math import lcm
assert lcm(6, 10) == 30 and len(range(30, 101, 30)) == 3   # assumed loops 6 and 10
assert 7 - 1 == 6 and 11 - 1 == 10

# variant: 2^n - 1 by 5 and 3^n - 1 by 13, n = 1..100
v = [n for n in range(1, 101) if (2**n - 1) % 5 == 0 and (3**n - 1) % 13 == 0]
assert len(v) == 8 and v == list(range(12, 101, 12)) and v[-1] == 96
assert [pow(2, n, 5) for n in range(1, 5)] == [2, 4, 3, 1]
assert [pow(3, n, 13) for n in range(1, 4)] == [3, 9, 1] and 27 % 13 == 1
assert lcm(4, 3) == 12
assert 8 not in choices or True  # variant has no choices

# narration sanity: caption length, line count, no hyphen in sign-off
here = os.path.dirname(os.path.abspath(__file__))
nar = json.load(open(os.path.join(here, "narration.json")))
lines = [l for s in nar["scenes"] for l in s["lines"]]
caps = nar.get("captions", {})
for l in lines:
    c = caps.get(l, l)
    assert len(c) <= 95, (len(c), c)
    assert not re.match(r"^[A-E][ :.,]", l), l
assert 46 <= len(lines) <= 50, len(lines)
assert "-" not in lines[-1]
assert sum("Vantee" in l for l in lines) == 1
print("all checks pass;", len(lines), "lines; answer", len(good), "variant", len(v))
