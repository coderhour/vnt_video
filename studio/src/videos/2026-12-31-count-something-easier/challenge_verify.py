# Merge into .claude/skills/math-formula/challenges_verify.py (uses its imports: combinations, product).
def v_count_something_easier():
    def split(left):  # the first kid left picks two teammates: each unnamed split is made once
        return sum(split([k for k in left[1:] if k not in c]) for c in combinations(left[1:], 2)) if left else 1
    teams = set()
    for w in product("RB-", repeat=6):
        r, b = (frozenset(i for i in range(6) if w[i] == c) for c in "RB")
        if r and b:
            teams.add(frozenset((r, b)))
    return split(list(range(9))), len(teams)
