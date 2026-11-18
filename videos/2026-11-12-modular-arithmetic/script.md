# AMC 10 Core Formula: Modular Arithmetic

## The formula

On a clock, eight hours after seven o'clock is three o'clock. So seven plus eight is three!

I'm Vantee. Clock math tames giant numbers, and the AMC 10 loves it.

## What it says

Seven plus eight is fifteen. Fifteen hours is one full lap of twelve, plus three.

So fifteen and three land on the same spot: fifteen is congruent to three, mod twelve.

Congruent means same remainder. Fifteen and three both leave three when divided by twelve.

Any m works: a clock with m spots, from zero to m minus one. Here's mod seven.

Forty-four is six laps of seven, forty-two, plus two. So forty-four is congruent to two, mod seven.

Say a is congruent to b, and c is congruent to d, mod m.

Then a plus c is congruent to b plus d. Same for minus and times.

So a to the n is congruent to b to the n. Powers are just repeated times!

The rules: whole numbers, the same m everywhere, and only plus, minus and times. Never divide!

Check: seventeen is five, mod twelve, and twenty is eight. Five times eight is forty, which leaves four.

Seventeen times twenty is three hundred forty: twenty-eight twelves, plus four. Four again!

## Why it's true

Why does it work? Start with plus. Seventeen is one lap of twelve, plus five. Twenty is one lap, plus eight.

Add them: two laps, plus five plus eight. A full lap brings the hand right back where it was.

So only five plus eight decides the spot. Minus works the same way, with laps going backwards.

Now times. Draw seventeen times twenty as a rectangle of little squares.

Cut the seventeen into twelve plus five, and the twenty into twelve plus eight. Four pieces.

Three pieces have a side of twelve: twelve by twelve, twelve by eight, and five by twelve.

A side of twelve means full rows of twelve squares. Those are whole laps!

Only the five by eight corner is left: forty squares. So seventeen times twenty acts like five times eight.

Any numbers work the same way: only the corner of the two remainders counts.

Powers are repeated times, so keep just the remainder at each step.

Try powers of two, mod seven.

Two. Times two is four. Times two is eight, and eight is one, mod seven.

Times two: two again! Each step uses only the last remainder, so two, four, one repeats forever.

So the formula isn't magic. Full laps of the clock never move the hand.

## Example 1: a giant power

Example one. Take two thousand twenty-five to the power two thousand twenty-six.

What is its remainder when divided by seven?

Which formula? A giant power, so shrink the base first.

Two thousand twenty-five divided by seven is two hundred eighty-nine, remainder two.

So two thousand twenty-five is congruent to two, mod seven.

Now we need two to the two thousand twenty-six.

Two cubed is eight: that's one, mod seven.

And two thousand twenty-six is three times six hundred seventy-five, plus one.

So it's six hundred seventy-five copies of two cubed, times one more two.

Each copy is one, so together they make one. Times two: the remainder is two!

## Example 2: a remainder table

Example two. Pick a whole number n from one to one hundred at random.

What is the probability that n squared plus n plus one is divisible by seven?

Choices: seven over fifty, one over seven, two over seven,

twenty-nine over one hundred, or three over ten.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Don't test all hundred! n squared plus n plus one uses only times and plus,

so only n's remainder mod seven matters. Test the remainders zero to six.

Zero gives one. One gives three. Two gives four plus two plus one: seven. Divisible!

Three gives thirteen, which leaves six. Four gives twenty-one: divisible again!

Five gives thirty-one, which leaves three. Six gives forty-three, which leaves one.

So n must leave two or four. Two, nine, up to one hundred: two plus fourteen sevens. Fifteen numbers.

Four, eleven, up to ninety-five: four plus thirteen times seven. Fourteen.

Fifteen plus fourteen: twenty-nine over one hundred!

Two over seven counts two remainders out of seven. But one hundred isn't a multiple of seven.

Three over ten counts fifteen twice.

Seven over fifty is the fourteen alone. One over seven keeps one remainder.

## Example 3: two cycles at once

Example three is a challenge.

For how many n from one to one hundred is three to the n, plus n cubed, divisible by five?

Choices: ten, fifteen, twenty, twenty-five, or forty.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

First, three to the n, mod five. Three, then three times three, nine, which is four.

Then four times three, twelve, which is two. Then two times three, six, which is one. A cycle of four!

Next, n cubed needs only n's remainder. One cubed is one. Eight leaves three. Twenty-seven leaves two.

Sixty-four leaves four, and one hundred twenty-five leaves zero. A cycle of five.

Line up both rows for n from one to twenty, and add each column.

Each sum is between one and eight, so it must be exactly five.

That's n equals four, six, seven and thirteen.

After twenty, both rows restart together, because twenty is a multiple of four and of five.

One hundred is five blocks of twenty. Five blocks, four hits each: twenty!

Check only one to four, and you'd see one hit in four. That gives the trap answer, twenty-five.

Forty needs eight hits per block. Ten and fifteen miss some hits. Check every column!

## Common traps

Trap one: dividing. Six and eighteen are the same spot, mod twelve. Halve both: three and nine.

Three and nine are NOT the same spot! Dividing breaks the rule.

Trap two: shrinking the exponent by m. Two to the ninth, mod seven, is NOT two to the second.

Two to the ninth is five hundred twelve, which leaves one. But two squared is four. Wrong!

Shrink it by the cycle length, three, instead. Nine is three threes, remainder zero: the LAST spot, one.

## Pro tips

Pro tip: six is one step before zero, so six is congruent to minus one, mod seven.

So six to the power one hundred is negative one to the power one hundred: just one!

## Last video's challenge

Before we wrap up: last video's challenge!

Make the n terms cancel. Five times three n plus four is fifteen n plus twenty. Three times five n plus two is fifteen n plus six.

Subtract: twenty minus six is fourteen. So the GCD divides fourteen.

Is fourteen reached? n equals eight gives twenty-eight and forty-two. Yes! The answer is C!

## Your challenge

Now here's your challenge!

What is the remainder when two to the two thousand twenty-six, plus three to the two thousand twenty-six, is divided by five? A, zero. B, one. C, two. D, three. Or E, four.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

Congruent means landing on the same spot of an m-hour clock.

Plus, minus and times keep it. Dividing doesn't.

Giant number? Throw away the full laps. Keep exploring!
