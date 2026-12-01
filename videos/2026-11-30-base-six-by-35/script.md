# Base 6 Shuffle: How Many Divide by 35? | AMC 10-Style Level 5

## The question

Shuffle zero to five into base six.

Do more than fifty divide by thirty-five? Take a guess!

Hi, I'm Vantee.

Today's AMC 10-style question: a six-digit base-six number uses each digit, zero to five, exactly once.

It can't start with zero. How many of these numbers are divisible by thirty-five?

Is it twelve, twenty-four, thirty-six, sixty, or seventy-two?

Quick base-six refresher. Each place is worth six times the place to its right.

From the right, the places are worth one, six, thirty-six, two hundred sixteen, and so on.

We want the shuffles that are multiples of thirty-five. And thirty-five is five times seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: test five, then seven

Welcome back! Let's split the job. First we test five, then we test seven.

Here's the key: six is five plus one. Thirty-six is thirty-five plus one.

Look at all six place values. Each one ends in a one or a six.

So each one is a multiple of five, plus one. For five, only the digit sum matters.

The digit sum is zero plus one, up to five: fifteen. That's a multiple of five!

So EVERY shuffle divides by five. The five test is free. All the work is in seven.

Now seven. Six is seven minus one, so six is one SHORT of a multiple of seven.

Thirty-six is thirty-five plus one: one OVER. Two hundred sixteen is two hundred seventeen minus one: one short.

Why does it flip? Six times one over is six over, and that's one short of the next seven.

So the places go over, short, over, short, just like the eleven test in base ten.

Call the six digits a, b, c, d, e, f. The digits a, c and e sit on the short places.

So it divides by seven exactly when this gap does: b plus d plus f, minus the sum of a, c and e.

Let's call a plus c plus e the odd sum. The other three digits make fifteen minus the odd sum.

The odd places hold three different digits, so the odd sum is between three and twelve.

Odd sum four: the even sum is eleven, a gap of seven. Odd sum eleven: the gap is minus seven.

The gap is always odd, so it can never be zero. Only four and eleven work!

Which digits add to four? Only zero, one and three. The partner set, two, four and five, makes eleven.

Case one: two, four and five in the odd places. Three times two times one: six orders.

Zero, one and three fill the even places, in six orders too. Six times six is thirty-six.

Case two: zero, one and three in the odd places. But a is the first digit, so it can't be zero.

So a is one or three: two choices. Then c and e go in two orders. That's four.

The even places take two, four and five in six orders. Four times six is twenty-four.

Thirty-six plus twenty-four makes

Sixty numbers! That's more than fifty. Did your guess win?

## Solution 2: cut it into pairs

Here's a faster way, which checks five and seven at once.

Thirty-six is thirty-five plus one. And thirty-six times thirty-six is a multiple of thirty-five, plus one.

So cut the number into three pairs: the first two digits, the middle two and the last two.

For thirty-five, the number acts just like the sum of the three pairs.

Each pair is six times its left digit, plus its right digit.

So the pairs add to six times the odd sum, plus fifteen minus it: five times the odd sum, plus fifteen.

That's between thirty and seventy-five. So it's thirty-five or seventy: odd sums four and eleven!

Same cases, same sixty. Pick this way when the base squared is one more than your divisor.

## Common traps

Choice C, thirty-six, counts only case one: two, four and five in the odd places.

Choice B, twenty-four, counts only case two. Each one alone misses the other case.

Choice E, seventy-two, forgets that the first digit can't be zero. Then case two would count thirty-six.

Choice A, twelve, is far too few. Case one alone already gives thirty-six numbers.

## Your turn: base four

Your turn! A four-digit base-four number uses zero, one, two and three exactly once.

It can't start with zero. How many of these are divisible by fifteen?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Base four: the answer

Fifteen is three times five. Four is three plus one, and the digits add to six. The three test is free!

Four is five minus one, so for five the places flip. The gap is six minus twice the odd sum, a plus c.

That gap is between minus four and four, so it must be zero. The odd sum is three.

So a and c are one and two, or zero and three.

One and two: two orders, times two orders for the rest. That's four.

Zero and three: the three must lead. One way, times two. That's two.

Four plus two makes

Six numbers!

## Recap

The big idea: in base b, divisibility by b minus one only needs the digit sum.

Divisibility by b plus one needs the alternating sum: plus, minus, plus, minus.

Keep exploring, and I'll see you next time!
