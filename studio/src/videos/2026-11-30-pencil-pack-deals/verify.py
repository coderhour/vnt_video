"""Verify amc_practice_amc10_algebra_template:c7-016 (pencil packs) and the variant.

Singles 10c, 7-pack 55c, 13-pack 90c. Count n in 1..60 such that some m > n
has cheapest(m) < cheapest(n). Bank: choice D = 13.
"""


def cheapest_table(single, packs, limit):
    """cost[n] = cheapest price for EXACTLY n pencils (DP, unbounded)."""
    INF = float("inf")
    cost = [0] + [INF] * limit
    for n in range(1, limit + 1):
        best = cost[n - 1] + single
        for size, price in packs:
            if n >= size:
                best = min(best, cost[n - size] + price)
        cost[n] = best
    return cost


def beaten(single, packs, N):
    big = max(s for s, _ in packs)
    cost = cheapest_table(single, packs, N + 3 * big)
    return [n for n in range(1, N + 1)
            if any(cost[m] < cost[n] for m in range(n + 1, N + 3 * big + 1))], cost


# ---- main question ----
packs = [(7, 55), (13, 90)]
bad, cost = beaten(10, packs, 60)
assert bad == [6, 11, 12, 19, 24, 25, 32, 37, 38, 45, 50, 51, 58], bad
assert len(bad) == 13
choices = [5, 8, 12, 13, 15]
assert choices.index(len(bad)) == 3  # correct_index 3 -> D

# leftover price table 0..13 shown in Solution 1
assert cost[:14] == [0, 10, 20, 30, 40, 50, 60, 55, 65, 75, 85, 95, 105, 90], cost[:14]
# Solution 1 row 2: 14..26 = row 1 + 90
assert [cost[13 + r] for r in range(14)] == [90 + cost[r] for r in range(14)]
assert cost[14] == 100 and 2 * 55 == 110  # 13+1 beats two 7-packs

# "beaten" leftovers within a block
leftover_bad = [r for r in range(13)
                if any(cost[r2] < cost[r] for r2 in range(r + 1, 13)) or cost[r] > 90]
assert leftover_bad == [6, 11, 12]
# safe leftovers all cost <= 85 or are rising: check 5 and 10 explicitly
assert cost[5] == 50 < 55 and cost[10] == 85 < 90

# Solution 2: price formula 90q + cost[r] for every n (swap argument)
cost = cheapest_table(10, packs, 400)
for n in range(0, 400):
    q, r = divmod(n, 13)
    assert cost[n] == 90 * q + cost[r], n
# the three swaps
assert 13 * 10 == 130 > 90
assert 2 * 55 == 110 > 90 + 10 == 100
assert 55 + 6 * 10 == 115 > 90
# brute force over all purchases (not DP) agrees, with the swap-limited form
for n in range(0, 120):
    brute = min(90 * b + 55 * a + 10 * (n - 13 * b - 7 * a)
                for b in range(n // 13 + 1) for a in range((n - 13 * b) // 7 + 1))
    assert brute == cost[n]
    limited = min(90 * (n // 13) + 55 * a + 10 * (n % 13 - 7 * a)
                  for a in range(2) if n % 13 >= 7 * a)
    assert limited == cost[n]

# counting per leftover
col = {r: [n for n in range(1, 61) if n % 13 == r] for r in (6, 11, 12)}
assert col[6] == [6, 19, 32, 45, 58]
assert col[11] == [11, 24, 37, 50]
assert col[12] == [12, 25, 38, 51]

# ---- wrong choices ----
assert len(col[6]) == 5                      # A: only 7 beats 6
assert len(col[11]) + len(col[12]) == 8      # B: forgot 7 beats 6
assert 3 * (52 // 13) == 12                  # C: stop at 52, miss 58
assert 3 * 5 == 15 and 63 > 60 and 64 > 60   # E: five per column

# ---- variant: singles 10, 6-pack 45, 10-pack 70, n from 1 to 45 ----
vbad, vcost = beaten(10, [(6, 45), (10, 70)], 45)
assert vbad == [5, 9, 15, 19, 25, 29, 35, 39, 45], vbad
assert len(vbad) == 9
assert vcost[:11] == [0, 10, 20, 30, 40, 50, 45, 55, 65, 75, 70]
vcost = cheapest_table(10, [(6, 45), (10, 70)], 300)
for n in range(0, 300):
    q, r = divmod(n, 10)
    assert vcost[n] == 70 * q + vcost[r]

print("all checks pass: answer 13 (D); variant 9")
