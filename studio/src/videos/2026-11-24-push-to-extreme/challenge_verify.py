# Merge into .claude/skills/math-formula/challenges_verify.py.
def v_push_to_extreme():
    from collections import Counter
    from itertools import combinations_with_replacement as cwr

    def only_mode(L, m):
        c = Counter(L)
        return all(c[m] > v for k, v in c.items() if k != m)

    # challenge: five scores 0..100, sum 400, median 85, 90 the only mode -> lowest possible score
    low = min(lo[0] for lo in cwr(range(86), 2) for hi in cwr(range(85, 101), 2)
              if sum(lo) + 85 + sum(hi) == 400 and only_mode(lo + (85,) + hi, 90))
    # short (= Example 3): seven positive whole numbers, sum 70, median 9, 12 strictly most often -> greatest smallest
    small = max(lo[0] for lo in cwr(range(1, 10), 3) for hi in cwr(range(9, 71), 3)
                if sum(lo) + 9 + sum(hi) == 70 and only_mode(lo + (9,) + hi, 12))
    return low, small
