# Merge into .claude/skills/math-formula/challenges_verify.py (uses its import: math).
def v_squeeze_then_check():
    sets = {tuple(sorted((a, b, c))) for a in range(1, 60) for b in range(1, 60) for c in range(1, 60)
            if a * b * c == 2 * (a + b + c)}
    least = min(math.lcm(a, b, 100 - a - b) for a in range(1, 99) for b in range(1, 100 - a)
                if len({a, b, 100 - a - b}) == 3)
    return len(sets), least
