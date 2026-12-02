# Two Ones Side by Side | AMC 8-Style Level 5

## The question

Guess first: how many seven-digit strings of zeros and ones have two ones touching?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a string of seven digits uses only zeros and ones.

How many such strings have at least two ones next to each other?

Is it thirty-four, sixty-four, ninety-four, one hundred seven, or one hundred twenty?

Each spot holds a zero or a one, like zero, one, one, zero, one, zero, zero.

Here two ones touch, so this string counts. One touching pair anywhere is enough.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the safe strings

Welcome back! Two options per spot gives two to the seventh: one hundred twenty-eight strings.

Touching pairs can show up anywhere, even several times. That's messy to count head on.

So let's count the opposite: strings where no two ones touch. Call them safe strings.

Then our answer is one hundred twenty-eight minus the safe strings.

Let's build safe strings one digit at a time, and sort them by their last digit.

Adding a zero is always safe. Adding a one is safe only right after a zero.

Length one: zero, or one. That's one ending in zero, one ending in one. Two safe strings.

Length two: put a zero on both, so two end in zero. Only the zero gets a one after it.

Two plus one: three safe strings. One, one is the only string thrown out.

New zero endings equal the last total. New one endings equal the last zero endings.

Look: the last zero endings were the total one row earlier. That's two lengths back, in all.

Each total adds the two before it: two, three, five, eight, thirteen, twenty-one, thirty-four.

That's thirty-four safe strings. One hundred twenty-eight minus thirty-four gives…

Ninety-four. Choice C!

## Solution 2: one-zero bricks

Here's a second way to count the safe strings, sorted by how many ones they have.

In a safe string, every one is followed by a zero, except maybe the very last digit.

So tack one extra zero onto the end. Now every one has its own zero right behind it.

Glue each one to its zero to make a brick. Now it's just bricks and zeros, eight spots long.

No bricks: all zeros, one string. One brick and six zeros: seven pieces, seven places for the brick.

Two bricks and four zeros: six pieces. Pick two for bricks: six times five, over two for order. Fifteen.

Three bricks and two zeros: five pieces. Pick the two zeros: five times four over two, ten.

Four bricks fill all eight spots: one string.

One plus seven plus fifteen plus ten plus one: thirty-four safe strings again!

Use the table for long strings. Use bricks to sort them by how many ones they have.

## Common traps

Thirty-four counts the safe strings, with no touching ones. It's the step before the answer.

One hundred seven? That's what you'd get if you used twenty-one, the safe count for six digits.

One hundred twenty-eight minus twenty-one is one hundred seven. One row too early!

One hundred twenty? That's what you'd get if you threw out only strings with under two ones.

That's all zeros plus seven single ones: eight. One hundred twenty-eight minus eight is one hundred twenty.

But one, zero, one, zero, zero, zero, zero has two ones that don't touch. It doesn't count.

Sixty-four? That's what you'd get if you guessed half of one hundred twenty-eight. Too few!

## Your turn: eight digits

Your turn! Same rule, but now the string has eight digits of zeros and ones.

How many have at least two ones next to each other?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Eight digits: the answer

Eight digits make two to the eighth, two hundred fifty-six strings.

The safe counts grow one more step: twenty-one plus thirty-four is fifty-five.

Two hundred fifty-six minus fifty-five leaves…

Two hundred one!

## Recap

When a pattern can show up anywhere, count the strings that avoid it, then subtract.

Grow the safe strings one digit at a time: each count adds the two before it.

Write a secret code of zeros and ones, and look for touching pairs. Happy coding!
