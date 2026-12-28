# LCM 72 but GCD 1: Count the Triples

## The question

Three numbers have L C M seventy-two and G C D one.

Over two hundred, or fewer?

Hi, I'm Vantee.

Here's an AMC 10-style question. How many ordered triples a, b, c of positive integers

have greatest common divisor one, and least common multiple seventy-two?

Here are the five choices. Take a good look.

Here's one that works: eight, nine, eighteen. The L C M is seventy-two.

Nine and eighteen do share a nine. That's fine! Nothing above one divides ALL three.

Ordered means nine, eight, eighteen counts as a different triple.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: score each prime

Welcome back! Seventy-two is two cubed times three squared.

Each number divides seventy-two, so it's built only from twos and threes.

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

Any pattern of twos goes with any pattern of threes. So we multiply.

Here's one pick for each prime. Read down the columns: eight, nine and eighteen again!

Eighteen times twelve is…

Two hundred sixteen! So yes, more than two hundred.

## Solution 2: throw out the bad ones

Here's a second way: count ALL the score patterns, then throw out the bad ones.

For the twos, each number has four possible scores. Four times four times four is sixty-four.

Some patterns have no three. They use only zero, one and two. Three cubed is twenty-seven.

Some patterns have no zero. They use only one, two and three. That's twenty-seven again.

But careful! Patterns with no three AND no zero got thrown out twice.

Those use only one and two. Two cubed is eight, so add eight back.

Sixty-four minus twenty-seven minus twenty-seven plus eight is eighteen. It matches!

Now the threes. Each number has three possible scores, so three cubed is twenty-seven patterns.

Eight have no two, and eight have no zero. All ones got thrown out twice, so add one back.

Twenty-seven minus eight minus eight plus one is twelve. Same counts, so the same answer!

When would you pick this one? When there are more numbers, and the list of patterns gets long.

## Common traps

Choice E, seven hundred three, forgets the G C D. Nobody has to score zero.

That gives thirty-seven ways and nineteen ways, which is far too many.

Choice A, one hundred ten, never adds back the patterns thrown out twice.

Choice B, one hundred sixty-two, is what you'd get if you missed one copy case for the threes.

Then the threes have only nine ways, and eighteen times nine is one hundred sixty-two.

Choice D, two hundred eighty-eight: for the twos, place a three, then a zero, then any score.

That's twenty-four ways for the twos, but it counts patterns like three, three, zero twice.

## Your turn: a new GCD

Your turn! This time, the G C D is not one.

How many ordered triples have L C M seventy-two, and G C D two?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## The new GCD: the answer

The G C D, two, has one two in it. So the twos now score from one to three, not from zero.

The only middle score is two. Six plus three plus three: twelve ways for the twos.

The G C D has no threes, so the threes still go from zero to two. Twelve ways, like before.

Twelve times twelve is…

One hundred forty-four!

## Recap

The big idea: for each prime, the L C M sets the top score, and the G C D sets the bottom score.

Someone must hit the top, and someone must hit the bottom. Count each prime, then multiply.

You have got this!
