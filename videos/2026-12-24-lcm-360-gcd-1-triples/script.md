# LCM 360, GCD 1: How Many Triples?

## The question

Three numbers have L C M three hundred sixty and G C D one.

Are there MORE than a thousand such triples, or fewer? Guess now!

Hi, I'm Vantee.

Here's an AMC 10-style question. How many ordered triples a, b, c of positive integers

have least common multiple three hundred sixty, and greatest common divisor one?

Here are the five choices. Take a good look.

Here's one that works: forty, nine, eighteen. The L C M is three hundred sixty.

Nine and eighteen do share a nine. That's fine! Nothing above one divides ALL three.

Ordered means nine, forty, eighteen counts as a different triple.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: score each prime

Welcome back! Three hundred sixty is two cubed times three squared times five.

Each number divides three hundred sixty, so it's built only from twos, threes and fives.

Let's look at just the twos. Give each number a score: how many twos it has, from zero to three.

The L C M keeps the biggest score. So someone must score three.

The G C D keeps the smallest score. So someone must score zero.

So one number scores three and another scores zero. What about the last number?

Maybe it scores one. Then the scores are three, one and zero, in some order.

There are three spots for the three, then two spots for the zero. That's six orders.

Maybe it scores two. Three, two and zero: that's six more orders.

Or it repeats the three. Three, three, zero: now pick who holds the zero. Three ways.

Or it copies the zero. Three, zero, zero: just pick who gets the three. Three ways.

Six plus six plus three plus three: eighteen ways for the twos.

Now the threes. Scores go from zero to two, and we need a two and a zero.

If the last number scores one, that's six orders. If it copies, that's three plus three.

So there are twelve ways for the threes.

There's only one five, so scores are zero or one. No middle score this time!

Only the copies are left. Three plus three is six ways for the fives.

Any pattern of twos goes with any pattern of threes and any pattern of fives. So we multiply.

Here's one pick for each prime. Read down the columns, and we get forty, nine and eighteen again!

Eighteen times twelve is two hundred sixteen. Then two hundred sixteen times six is…

One thousand two hundred ninety-six! So yes, more than a thousand.

## Solution 2: throw out the bad ones

Here's a second way: count ALL the score patterns, then throw out the bad ones.

For the twos, each number has four possible scores. Four times four times four is sixty-four.

Some patterns have no three. They use only zero, one and two. Three cubed is twenty-seven.

Some patterns have no zero. They use only one, two and three. That's twenty-seven again.

But careful! Patterns with no three AND no zero got thrown out twice.

Those use only one and two. Two cubed is eight, so add eight back.

Sixty-four minus twenty-seven minus twenty-seven plus eight is eighteen. It matches!

For the threes, twenty-seven minus eight minus eight plus one is twelve.

For the fives, eight minus one minus one is six. Same counts, so the same answer!

When would you pick this one? When there are more numbers, and the list of patterns gets long.

## Common traps

Choice E, four thousand nine hundred twenty-one, forgets the G C D. Nobody has to score zero.

That gives thirty-seven, nineteen and seven ways, which is far too many.

Choice A, six hundred sixty, never adds back the patterns thrown out twice.

Choice C, one thousand seven hundred twenty-eight, lets the fives be anything: eight ways.

But all zeros loses the five from the L C M, and all ones makes five divide all three.

Choice D, two thousand nine hundred sixteen, is what you'd get if the threes could be anything.

## Your turn: a new GCD

Your turn! This time, the G C D is not one.

How many ordered triples have L C M two hundred, and G C D five?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The new GCD: the answer

Two hundred is two cubed times five squared. And the G C D, five, has no twos and one five.

So the twos score from zero to three, just like before: eighteen ways.

For the fives, the top score is two. But the smallest score is now one, not zero.

So scores are one or two, with no middle. Only the copies are left: three plus three, six ways.

Eighteen times six is…

One hundred eight!

## Recap

The big idea: for each prime, the L C M sets the top score, and the G C D sets the bottom score.

Someone must hit the top, and someone must hit the bottom. Count each prime, then multiply.

You have got this!
