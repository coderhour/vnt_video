# AMC 10 Core Formula: Conditional Probability

## The formula

Two dice, at least one six. Both sixes? Not one in six. One in ELEVEN!

Hi, I'm Vantee.

Chances that change when you learn something show up again and again on the AMC 10.

## What it says

Here are all thirty-six rolls, and each one is equally likely.

At least one six: six plus six, minus the shared corner. Eleven rolls.

Both sixes is just the corner. So once we know there's a six, it's one in eleven.

That's conditional probability: the chance of A once we know B. We write P of A given B.

The formula: P of A given B equals P of A and B, over P of B.

B must be possible: P of B can't be zero.

## Why it's true

Why divide? Gray out every roll without a six. Those didn't happen.

The eleven left are still equally likely. Slide them together: they're the new world.

Both sixes is one of them: one over eleven. With equal chances, just count inside B.

As chances, that's one over thirty-six, divided by eleven over thirty-six. The thirty-six cancels!

One in six would be right if we knew the FIRST die is a six. That's one column, not the cross.

So the formula isn't magic. It keeps only the part of the world where B happened.

## Trees: total probability

Unequal chances? Grow a tree. A fair coin picks one of two bags.

Bag one: three red marbles, one blue. Bag two: one red, one blue. We draw a red. Is it from bag one?

Multiply along the branches. Bag one, then red: one over two times three over four. Three eighths.

Bag two, then red: one over two times one over two. Two eighths.

Cut the blue branches, and add the red ones: five eighths. That's called total probability.

So P of bag one given red is three eighths over five eighths: three fifths!

## Example 1: Ann's dice

Example one. Ann and Ben each roll a die.

Given that Ann's number is greater than Ben's, what's the chance Ann rolled a six?

The word given marks B: Ann is higher. A is Ann rolling a six. Equal chances, so we count.

A two beats one roll, a three beats two rolls, up to a six beating five rolls.

One plus two plus three plus four plus five: fifteen rolls. Five of them have Ann rolling a six.

Five over fifteen is one third. Without the condition, it was one over six.

## Example 2: even product

Three different cards are drawn from cards numbered one to nine.

Given that the product of the three numbers is even, what's the chance their sum is even?

Choices: one half, eleven over twenty-one, twenty over thirty-seven, twenty-two over thirty-seven, or two thirds.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Nine choose three: nine times eight times seven, over six. Eighty-four sets.

The product is odd only if all three are odd: five choose three, ten sets.

So B is eighty-four minus ten: seventy-four sets.

Each odd card flips the sum between odd and even, so an even sum needs zero or two odd cards.

Both kinds hold an even card, so they're inside B.

Three evens: four choose three, four sets. Two odds and an even: five choose two, ten, times four. Forty.

That's forty-four. Forty-four over seventy-four: twenty-two over thirty-seven!

Eleven over twenty-one divides by all eighty-four. Twenty over thirty-seven drops the all-even sets.

One half treats odd and even sums as equally likely.

Two thirds says two of three kinds work: one even, or three evens.

But those kinds hold forty, thirty and four sets. They aren't equally likely.

## Example 3: four bags

Four bags hold four marbles each: one, two, three and four reds, the rest blue.

Pick a bag at random. Draw a marble, put it back, and draw again. Both are red.

Now draw two more from the same bag, without putting back. What's the chance both are red?

Choices: five over twelve, seven over twelve, one hundred twenty-seven over one hundred eighty, fifty-nine over eighty, or five over six.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Step one: which bag is it? Grow a tree. Each bag starts at one quarter.

Two reds from bag three: three over four, squared, nine sixteenths. The others: one, four and sixteen sixteenths.

Keep those branches. The quarters match, so the bags compare as one, four, nine, sixteen, over their total, thirty.

Step two: two reds without putting back. Bag one: zero. Bag two: two over four times one over three is one over six.

Bag three: three over four times two over three, one half. Bag four: always red, so one.

Four thirtieths times one over six, plus nine thirtieths times one half, plus sixteen thirtieths times one.

Over one hundred eighty: four plus twenty-seven plus ninety-six. One hundred twenty-seven over one hundred eighty!

Five over twelve skips step one. Seven over twelve updates on one red marble, not two.

Fifty-nine over eighty puts the marbles back in step two. Five over six predicts only ONE more red.

## Common traps

Trap one: dividing by everything. Five rolls over all thirty-six is five over thirty-six. But we KNOW Ann is higher!

Trap two: flipping the bar. Given Ann rolled a six, she's higher five times out of six.

But given she's higher, a six is one in three. P of A given B is not P of B given A.

## Summary

To sum up: P of A given B is P of A and B, over P of B. Knowing B shrinks the world.

Equal chances? Count inside B. Stages? Grow a tree, keep the B branches, and divide by their total.

Stay curious, and I'll see you in the next one!
