# Consecutive Sums in Exactly 4 Ways?

## The question

Fifteen or sixteen: which has more ways to be a sum of consecutive numbers?

Guess now, and hold on to it.

Hi, I'm Vantee.

Here's the question. Take each whole number n from one to one hundred.

Can n be written in exactly four ways as a sum of consecutive positive integers?

A single number on its own counts as one way. How many such n are there?

Choice A: seventeen. B: twenty-one. C: twenty-three. D: twenty-five. E: twenty-nine.

We count each number's runs, like seven plus eight for fifteen. We want exactly four runs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Staircases

Welcome back! Let's make a list of every run for fifteen.

Fifteen alone. Seven plus eight. Four plus five plus six.

And one plus two plus three plus four plus five. That's four ways.

Now sixteen. Seven plus eight is fifteen, and eight plus nine is seventeen.

Three in a row jumps too: four plus five plus six is fifteen, five plus six plus seven is eighteen.

Every run skips over sixteen, so it only works alone: one way. Why such a gap?

Draw four plus five plus six as a staircase of blocks.

Copy it, turn the copy upside down, and fit them together.

Together they make a rectangle: three rows of ten blocks.

That's three terms, and ten is the first plus the last. So two times fifteen equals three times ten.

Each run makes a rectangle like this, with two times n blocks.

The row length is two times the first number, plus the rows minus one.

So rows plus row length is an even number minus one. That's odd!

One side is odd and the other is even, every time.

The row length is the rows plus two times first minus one, so the rows are the short side.

Now go backwards. Thirty is one by thirty, two by fifteen, three by ten, five by six.

Each pair is odd times even, so each one builds a run. Four runs, just like our list.

For sixteen, thirty-two is one by thirty-two, two by sixteen, and four by eight.

Only one by thirty-two is odd times even. So sixteen has one way.

The odd side of each pair is an odd divisor of n, and each odd divisor makes one pair.

So ways equals odd divisors. Fifteen has four: one, three, five, fifteen.

So we need exactly four odd divisors. Strip out every factor of two.

Sixty becomes fifteen. Call what's left the odd part.

The odd part needs exactly four divisors. One shape is p times q, two different odd primes.

The other is a prime cubed, like twenty-seven: one, three, nine, twenty-seven.

Anything else misses. Three times three times five already has six divisors.

Odd numbers first: sixteen of the p times q kind, plus twenty-seven. That's seventeen.

Double them: thirty, forty-two, fifty-four, sixty-six, seventy, seventy-eight. Six more.

Double again: sixty and eighty-four. Once more, fifteen becomes one hundred twenty. Too big!

Seventeen plus six plus two. The answer is twenty-five!

## Solution 2: Middle number

Second way: a middle number. Four plus five plus six is three times its middle, five.

So pick an odd divisor of fifteen, like three. Put down three fives, then spread them out.

Now try the divisor fifteen. Fifteen ones, spread around one, run from negative six to eight.

Negative six up through six cancel to zero. What's left is seven plus eight!

So each odd divisor gives exactly one run. Pick this way to write the runs down fast.

Now count by odd part. Fifteen fits as fifteen, thirty and sixty: three numbers.

Twenty-one fits as twenty-one, forty-two and eighty-four: three again.

Twenty-seven, thirty-three, thirty-five and thirty-nine fit twice each. Eight more.

The other eleven odd parts, from fifty-one up to ninety-five, fit just once.

Three plus three plus eight plus eleven is twenty-five again.

## Common traps

Choice A, seventeen, counts only odd numbers. Doubling keeps the odd part, so thirty counts too.

Choice C, twenty-three, leaves out twenty-seven and fifty-four. A prime cubed has four divisors too.

Choice B, twenty-one, is what you'd get by also missing sixty and eighty-four.

Choice E, twenty-nine, would add forty-five, sixty-three, seventy-five and ninety-nine.

But each of those has six odd divisors, so six ways, not four.

## Your turn

Your turn. How many n from one to one hundred have exactly three ways?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three ways means three odd divisors. Only a prime squared has exactly three divisors.

So the odd part is nine, twenty-five, or forty-nine.

Nine, eighteen, thirty-six, seventy-two. Twenty-five, fifty, one hundred. Forty-nine, ninety-eight.

That's nine numbers. Did you get it?

## Recap

Ways to write n as a sum of consecutive positive whole numbers equals its number of odd divisors.

Keep exploring, and I'll see you next time!
