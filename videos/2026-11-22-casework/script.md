# AMC 8 Core Strategy: Casework

## The strategy

How many times a day does a twenty-four-hour clock show four digits going strictly up, like twelve thirty-four?

Checking all fourteen hundred forty minutes would take forever. One idea makes it easy.

Hi, I'm Vantee.

Today's strategy is casework: break one hard count into small, easy ones. It shows up again and again in contest problems.

## When to use it

Signal one: one choice follows a different rule, like a first digit that can't be zero.

Signal two: the question asks for all the possible values. More than one picture might fit.

Signal three: one thing has only a few options, like a first digit. That's your deciding feature.

## How it works

Step one: pick the deciding feature. Step two: split into cases, one for each option.

Step three: count each small case on its own. Step four: add them up.

Let's try it. How many two-digit numbers have digits that add up to ten or more?

The deciding feature is the tens digit. It can be one through nine.

Tens digit one: the units digit must be nine. That's one number, nineteen.

Tens digit two: the units digit is eight or nine. Two numbers.

Tens digit three: three numbers. Each step adds one, up to nine numbers for tens digit nine.

Add the cases: one plus two, all the way up to nine, is forty-five.

Why can we trust this? Every two-digit number has exactly one tens digit.

So each one lands in exactly one case: nothing missed, nothing counted twice.

## Example 1: isosceles angles

Example one. An isosceles triangle has an angle of fifty degrees.

What is the sum of all the different possible sizes of its largest angle?

Here's the signal: all the different possible sizes. More than one triangle might fit.

The deciding feature: where does the angle of fifty degrees sit? It's the top angle, or a base angle.

Case one: fifty is on top. The base angles share the other one hundred thirty degrees.

That's sixty-five each, so the largest is sixty-five.

Case two: fifty is a base angle, and so is the other one.

The top is one hundred eighty minus one hundred: eighty. Now the largest is eighty.

Add the two cases: sixty-five plus eighty is one hundred forty-five degrees.

## Example 2: two pairs of digits

Example two is contest-style. The digits three, five, five, three are two different digits, each used twice.

How many four-digit numbers use two different digits, each exactly twice?

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Here's the signal: the rule changes. A zero can't go first, but any other digit can.

So the deciding feature is: does the number use a zero?

Case one: no zero. Pick two digits from one to nine: nine times eight, over two, is thirty-six pairs.

We divide by two because three-five and five-three are the same pair.

For each pair, two of the four spots get the smaller digit: six ways. Thirty-six times six is two hundred sixteen.

Case two: zero and one other digit. That other digit has nine choices.

It must go first, and its second copy takes one of the three spots left. Nine times three is twenty-seven.

Add the cases: two hundred sixteen plus twenty-seven is two hundred forty-three. The answer is B!

Choice A, two hundred sixteen, forgets the zero case.

Choice C, two hundred seventy, puts a zero first: two hundred sixteen plus nine times six.

And two hundred seventy is every arrangement, even with a zero in front. So D and E are just too many.

## Example 3: the clock

Example three is a challenge: back to our clock, from midnight to twenty-three fifty-nine.

How many times a day are the four digits strictly increasing, like twelve thirty-four?

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The signal: the first digit has only three options, zero, one, or two. That's our deciding feature.

One more rule: the third digit is the tens of the minutes, so it's five or less.

Case zero. The second digit is at least one, so the third is at least two, and at most five.

Inside this case, split again by the third digit.

Third digit two: the second must be one, and the last can be three to nine. Seven times.

Third digit three: two choices before it, six after. Twelve.

Third digit four: three times five, fifteen. Third digit five: four times four, sixteen.

Case zero adds up to fifty.

Case one. The second digit is bigger than one, but smaller than the third, which is five or less.

So the hour is twelve, thirteen, or fourteen.

Twelve: the minutes go thirty-four to thirty-nine, forty-five to forty-nine, and fifty-six to fifty-nine. That's fifteen.

Thirteen gives nine, and fourteen gives four. Case one adds up to twenty-eight.

Case two. The second digit must be bigger than two, and there's no hour twenty-four. So the hour is twenty-three.

Minutes forty-five to forty-nine, and fifty-six to fifty-nine: nine times.

Add the cases: fifty plus twenty-eight plus nine is eighty-seven. The answer is D!

Fifty stops after case zero. Seventy-eight forgets case two.

Eighty-four is case zero if you forget that the third digit is five or less.

Two hundred ten counts every set of four different digits, without checking that it's a real time.

## Common traps

Three traps. Trap one: a missing case, like stopping at sixty-five in the triangle.

Trap two: cases that overlap. How many numbers from one to sixty have a digit five?

A five in the units place: six numbers. A five in the tens place: ten numbers.

Sixteen? No! Fifty-five is in both cases.

Split so each number lands in one case. Tens digit five: ten numbers.

Any other tens digit needs a units five: five more. Ten plus five is fifteen.

Trap three: a case that can't happen. Check that every case is real.

Also, learn when NOT to use casework. When a question says at least one,

the complement is often faster: count the opposite and subtract it.

## Your challenge

Now here's your challenge!

In how many ways can you make thirty cents with pennies, nickels and dimes? You don't need every kind of coin.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up. The signals: a rule that changes, all possible values, or one thing with few options.

The steps: pick the deciding feature, split, count each case, then add.

And every item must land in exactly one case.

Break one big count into small ones you can trust. Keep splitting, and see you next time!
