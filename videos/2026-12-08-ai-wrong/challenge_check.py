def v_ai_wrong():
    # a rule perfect on its 6 practice examples; its errors on 4 NEW examples: 1, 7, 0 and 4 cm
    new_errors = [1, 7, 0, 4]
    total = sum(new_errors)  # 12
    assert total % len(new_errors) == 0
    return total // len(new_errors)  # mean error on the new examples = 12 / 4 = 3 (the practice count, 6, plays no part)
