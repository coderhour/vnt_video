"""Verify 2026-12-21-seventy-digit-sum: bank amc_practice_amc8_mock_test_template:c2-217.
Q: remainder when 3^100 + 5^100 is divided by 7. Choices 1, 2, 4, 5, 6; correct_index 4 -> 6."""
choices = [1, 2, 4, 5, 6]
correct_index = 4

N = 3**100 + 5**100
ans = N % 7
assert ans == 6 and choices[correct_index] == ans

# hook: "Abby's number is seventy digits long"
assert len(str(N)) == 70
assert len(str(5**100)) == 70 and len(str(3**100)) == 48

# Solution 1: remainder strips (multiply the last remainder by the base, keep the remainder)
def strip(b, m, n=6):
    out, r = [], 1
    for _ in range(n):
        r = r * b % m
        out.append(r)
    return out
assert strip(3, 7) == [3, 2, 6, 4, 5, 1]
assert strip(5, 7) == [5, 4, 6, 2, 3, 1]
for k in range(1, 7):
    assert strip(3, 7)[k-1] == 3**k % 7 and strip(5, 7)[k-1] == 5**k % 7
# steps spoken: 3*3=9 -> 2; 2*3=6; 6*3=18 -> 4; 4*3=12 -> 5; 5*3=15 -> 1
assert [9 % 7, 6 % 7, 18 % 7, 12 % 7, 15 % 7] == [2, 6, 4, 5, 1]
# 5: 5*5=25 -> 4; 4*5=20 -> 6; 6*5=30 -> 2; 2*5=10 -> 3; 3*5=15 -> 1
assert [25 % 7, 20 % 7, 30 % 7, 10 % 7, 15 % 7] == [4, 6, 2, 3, 1]
assert 3**6 == 729 and 729 % 7 == 1 and 729 == 7 * 104 + 1
# 100 = 6*16 + 4 ; sixteen full laps, then four more steps
assert 100 == 6 * 16 + 4 and 16 * 6 == 96 and 96 + 4 == 100
assert 6 * 6 == 36 == 35 + 1 and 35 % 7 == 0
assert pow(3, 100, 7) == 4 == 3**4 % 7 and 3**4 == 81 and 81 == 77 + 4
assert pow(5, 100, 7) == 2 == 5**4 % 7 and 5**4 == 625 and 625 == 623 + 2
assert (4 + 2) % 7 == 6

# Solution 2: both cubes are one less than a multiple of seven
assert 3**3 == 27 == 28 - 1 and 5**3 == 125 == 126 - 1 and 28 % 7 == 0 and 126 % 7 == 0
# product of two "one less" numbers is one more; odd count -> one less
for a in range(6, 200, 7):          # a = 7k - 1
    for b in range(6, 200, 7):
        assert (a * b) % 7 == 1
assert 99 == 3 * 33 and 33 % 2 == 1
assert pow(27, 33, 7) == 6 and pow(125, 33, 7) == 6     # leaves six (one less than a multiple)
# then one more factor: six times three = 18 -> 4 ; six times five = 30 -> 2
assert 6 * 3 == 18 and 18 % 7 == 4 and 6 * 5 == 30 and 30 % 7 == 2
assert pow(3, 99, 7) * 3 % 7 == 4 and pow(5, 99, 7) * 5 % 7 == 2

# Traps (as spoken)
# B = 2: only five to the hundredth (bank note)
assert pow(5, 100, 7) == 2 == choices[1]
# C = 4: only three to the hundredth (bank note)
assert pow(3, 100, 7) == 4 == choices[2]
# A = 1: "what you'd get if you added the bases first": eight to the hundredth, eight leaves one
assert 3 + 5 == 8 and 8 % 7 == 1 and pow(8, 100, 7) == 1 == choices[0]
assert pow(8, 100, 7) != ans
# D = 5: "landed one spot too early in each cycle": third spots six and six, twelve leaves five
assert strip(3, 7)[2] == 6 and strip(5, 7)[2] == 6 and (6 + 6) % 7 == 5 == choices[3]
assert (3**3 + 5**3) % 7 == 5

# Variant: remainder when 2^100 + 5^100 is divided by 9 -> 2
assert strip(2, 9) == [2, 4, 8, 7, 5, 1]
assert strip(5, 9) == [5, 7, 8, 4, 2, 1]
assert [4*2 % 9, 8*2 % 9, 7*2 % 9, 5*2 % 9] == [8, 7, 5, 1] and 16 % 9 == 7 and 14 % 9 == 5 and 10 % 9 == 1
assert [25 % 9, 35 % 9, 40 % 9, 20 % 9, 10 % 9] == [7, 8, 4, 2, 1]
assert pow(2, 100, 9) == 7 and pow(5, 100, 9) == 4 and 7 + 4 == 11 and 11 % 9 == 2
assert (2**100 + 5**100) % 9 == 2
print("all checks pass: answer", ans, "(choice E), variant 2")
assert 6 == 7 - 1
