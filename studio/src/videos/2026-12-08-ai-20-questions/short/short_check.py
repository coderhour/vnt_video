"""Short check: the one statement the short adds to ep 11's verify.py.
Run: python3 studio/src/videos/2026-12-08-ai-20-questions/short/short_check.py

aha L0: "Don't ask: is it seven? That rules out just one number."
aha L1: "Ask: is it more than five hundred thousand? Yes or no, half are gone!"
Every other number (250,000, 125,000, 20 answers -> 1, ten questions handle 1,000 via 2**10 = 1,024) is in verify.py.
"""
N = 1_000_000
nums = range(1, N + 1)

# "is it seven?" with a "no" rules out exactly one number
assert sum(1 for x in nums if x == 7) == 1
assert sum(1 for x in nums if x != 7) == 999_999  # on screen: "999,999 left"

# "more than 500,000?" splits 1..1,000,000 exactly in half: either answer rules out 500,000
yes = sum(1 for x in nums if x > 500_000)
no = N - yes
assert yes == no == 500_000 == N // 2

# the halving list the short shows (same rule as verify.py: keep the bigger half, round up)
seq = [N]
while seq[-1] > 1:
    seq.append((seq[-1] + 1) // 2)
assert seq[:4] == [1_000_000, 500_000, 250_000, 125_000] and len(seq) - 1 == 20 and seq[-1] == 1
assert 2 ** 10 == 1024 >= 1000 > 512 == 2 ** 9  # "just ten can handle a thousand numbers"
print('halving:', seq)
print('all short checks pass')
