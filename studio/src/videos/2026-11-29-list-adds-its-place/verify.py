"""Verify amc_practice_amc8_mixed_template:c2-010 and every number the narration states."""
def make(a1, a2, n):
    a = [None, a1, a2]
    for k in range(3, n + 1):
        a.append(a[k - 1] - a[k - 2] + k)
    return a  # 1-indexed

a = make(1, 2, 110)
choices = [5047, 5050, 5149, 5150, 5252]
correct_index = 2
S100 = sum(a[1:101])
assert S100 == choices[correct_index] == 5149
assert choices.count(S100) == 1

# question examples
assert a[3] == 2 - 1 + 3 == 4 and a[4] == 4 - 2 + 4 == 6

# sol1: first twelve, as listed on screen
assert a[1:13] == [1, 2, 4, 6, 7, 7, 7, 8, 10, 12, 13, 13]
assert a[5] == 6 - 4 + 5 == 7 and a[6] == 7 - 6 + 6 == 7 and a[7] == 7 - 7 + 7 == 7
assert a[8] == 7 - 7 + 8 == 8
# each number is six more than the one six places before (checked far past 100)
assert all(a[k] == a[k - 6] + 6 for k in range(7, 111))
blocks = [sum(a[6 * j + 1: 6 * j + 7]) for j in range(16)]
assert blocks[0] == 1 + 2 + 4 + 6 + 7 + 7 == 27
assert blocks[1] == 7 + 8 + 10 + 12 + 13 + 13 == 63
assert all(blocks[j] - blocks[j - 1] == 36 == 6 * 6 for j in range(1, 16))
assert blocks[2] == 99
assert 100 == 16 * 6 + 4 and 96 == 16 * 6
assert blocks[15] == 27 + 15 * 36 == 567
assert sum(blocks) == 4752 == 16 * (27 + 567) // 2 == 8 * 594
assert 27 + 567 == 594
assert a[97:101] == [97, 98, 100, 102]
assert sum(a[97:101]) == 397
assert 4752 + 397 == 5149

# sol2: each number minus its place
w = [None] + [a[k] - k for k in range(1, 111)]
assert w[1:13] == [0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1]
assert all(w[k] == w[k - 1] - w[k - 2] + 1 for k in range(3, 111))  # the extra's own rule
assert all(w[k] == w[k - 6] for k in range(7, 111))
assert sum(w[1:7]) == 0 + 0 + 1 + 2 + 2 + 1 == 6
assert sum(range(1, 101)) == 5050 == 100 * 101 // 2
assert sum(w[1:97]) == 16 * 6 == 96
assert w[97:101] == [0, 0, 1, 2] and sum(w[97:101]) == 3
assert 5050 + 96 + 3 == 5149
# example spoken: 3rd number 4 = place 3 plus 1; 4th 6 = place 4 plus 2
assert a[3] == 3 + 1 and a[4] == 4 + 2

# traps (as spoken)
assert sum(a[1:100]) == 5047 == 5149 - 102 and a[100] == 102          # A: first 99
assert sum(range(1, 101)) == 5050                                      # B: number = its place
assert sum(k + 1 for k in range(1, 101)) == 5150 == 5050 + 100          # D: place plus one, wobble dropped
# D story: average extra per block = 6 / 6 = 1, but the last 4 extras are 0,0,1,2 = 3, not 4
assert sum(w[1:101]) == 99 and 100 - 99 == 1
assert sum(a[1:102]) == 5252 == 5149 + 103 and a[101] == 103           # E: first 101

# variant: starts 1, 3; sum of first 40
v = make(1, 3, 60)
assert v[1:13] == [1, 3, 5, 6, 6, 6, 7, 9, 11, 12, 12, 12]
vw = [None] + [v[k] - k for k in range(1, 61)]
assert vw[1:7] == [0, 1, 2, 2, 1, 0] and sum(vw[1:7]) == 6
assert all(vw[k] == vw[k - 6] for k in range(7, 61))
assert 40 == 6 * 6 + 4
assert sum(range(1, 41)) == 820 == 40 * 41 // 2
assert 6 * 6 == 36
assert vw[37:41] == [0, 1, 2, 2] and sum(vw[37:41]) == 5
VAR = sum(v[1:41])
assert VAR == 820 + 36 + 5 == 861
assert v[3] == 3 - 1 + 3 == 5
# variant differs from the original rule's first-40 sum
assert sum(a[1:41]) == 859 != VAR
print("all checks pass: answer", S100, "(choice C), variant", VAR)

# extra spoken facts
assert 50 * 101 == 5050
assert sum(vw[1:41]) == 41 and 6 * 6 + 5 == 41
# "same extras rule, so they repeat every six": true for ANY start
for x in range(-5, 6):
    for y in range(-5, 6):
        s = make(x, y, 40)
        assert all(s[k] == s[k - 6] + 6 for k in range(7, 41))
        e = [s[k] - k for k in range(1, 41)]
        assert sum(e[0:6]) == 6
# the 3rd/4th example arithmetic as captioned
assert 2 - 1 + 3 == 4 and 4 - 2 + 4 == 6
print("extra checks pass")
