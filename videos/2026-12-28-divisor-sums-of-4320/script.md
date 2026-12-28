# Divisors of 4320: How Many Odd Sums? | AMC 10 Number Theory

## The question

Odd or even? Add up the divisors of every divisor of this number.

Hi, I'm Vantee.

Today's AMC 10-style puzzle. Our number is two to the fifth times three cubed times five.

For how many of its positive divisors d is the sum of the positive divisors of d odd?

Choice A, six. Choice B, eight. Choice C, twelve. Choice D, sixteen. Or choice E, twenty-four.

Multiplied out, our number is four thousand three hundred twenty.

So it's two steps. First, pick a divisor of our number, like four.

Then add up its own divisors: one plus two plus four is seven, odd. We count the odd sums.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the odd terms

Welcome back! Every divisor is built from our number's primes: twos, threes, and maybe a five.

The power of two runs from zero to five. That's six choices, so we draw six columns.

Each row starts with an odd divisor: a power of three, with or without a five.

Four powers of three, times two, makes eight rows. Six times eight is forty-eight divisors in all.

Start with the first column, the odd divisors. Let's add up their divisors.

One gives just one. Three gives one plus three, four.

Nine gives one plus three plus nine, thirteen. Twenty-seven gives forty.

Now the rows with a five. Five gives one plus five, six. Fifteen gives twenty-four.

Forty-five gives seventy-eight, and one hundred thirty-five gives two hundred forty. All even!

Why? Each sum is a pile of odd numbers. An odd number of odd terms makes an odd sum.

But with a five, the terms pair up: one with five, three with fifteen, nine with forty-five.

Pairs make an even count, so an even sum. In this column, only one and nine have odd sums.

Now move right along a row: nine times two is eighteen. Its new divisors all have a two in them.

Those are even, and the even ones can't flip odd or even. Eighteen's sum is thirty-nine, still odd!

So we keep two rows: the one that starts with one, and the one that starts with nine.

The power of two can be anything. That's six choices in every row.

Two rows of six divisors each make…

Twelve!

## Solution 2: a bracket per prime

Here's a second way. Write the divisors of one hundred eight in a little grid.

Powers of two go across: one, two, four. Powers of three go down: one, three, nine, twenty-seven.

Each cell is a product, so the grid's total is the twos bracket times the threes bracket.

That's seven times forty, two hundred eighty. Even, because forty is even!

An odd times an odd is odd, but one even bracket makes the whole thing even.

The twos bracket is one plus even numbers, so it's always odd.

The threes bracket is all odd numbers. It's odd only when it has an odd number of terms.

So the power of three must be zero or two.

A five would add one more bracket: one plus five, six. That's even, so no fives allowed!

Six choices for the twos, two for the threes, one for the five. Six times two times one is twelve.

When would you pick this one? When there are several primes: each one gets its own bracket.

## Common traps

Twenty-four is the tempting trap. It comes from letting the five stay: six times two times two.

But five's own divisors add to six, which is even. A single five always spoils the sum.

Six is what you'd get if you kept only the row that starts with one, and forgot nine's row.

Counting only the square divisors gives six as well: three times two.

But two isn't a square, and its divisors add to three, odd.

Eight is what you'd get if you counted the odd divisors. But three's divisors add to four, even.

Sixteen is what you'd get if you kept those eight and their doubles: eight times two.

Three sneaks in there again. We need an odd SUM, not an odd divisor.

## Your turn: divisors of 3600

Your turn! For how many positive divisors d of three thousand six hundred is the sum of the divisors of d odd?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Divisors of 3600: the answer

Three thousand six hundred is two to the fourth times three squared times five squared.

Three and five are odd primes, so each power must be even: zero or two. That's two choices each.

The power of two is free again: five choices. Five times two times two gives…

So there are twenty divisors!

## Recap

The big idea: a sum is odd exactly when it has an odd number of odd terms.

So for an odd sum, every odd prime needs an even power, and the twos can be anything.

Now go try the variant again without me!
