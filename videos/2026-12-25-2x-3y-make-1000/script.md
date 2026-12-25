# 2x + 3y = 1000: Which Pairs Survive? | AMC 10 Number Theory

## The question

The tempting answer is eighty-three. It's wrong!

Let's find out which pairs it forgot to throw away.

Hi, I'm Vantee.

How many ordered pairs of positive whole numbers x and y make two x plus three y equal one thousand,

and have a greatest common divisor of one?

A greatest common divisor of one means x and y share no factor bigger than one.

Here's a pair that counts: x is four hundred ninety-seven, and y is two.

But four hundred ninety-four and four are both even. That pair is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: trade and test

Picture a bar one thousand long, built from short tiles of two and long tiles of three.

Let's start with only short tiles. That takes five hundred of them.

Three short tiles make six, and two long tiles make six too. So we can trade!

After t trades, y is two t, and x is five hundred minus three t.

Does trading find every pair? Two x and one thousand are both even, so three y is even too.

That makes y even, so y is always two t for some whole number t. We didn't miss any!

We need at least one trade, so that y is positive.

After one hundred sixty-six trades, just two short tiles remain. We cannot trade again.

So t runs from one to one hundred sixty-six.

Now for the big idea. Say some whole number d divides both x and y.

Then d divides two x, and d divides three y. So d divides their sum, one thousand!

The only primes inside one thousand are two and five.

So we don't have to test every factor. We only test two and five!

Test two first. We know y is always even, so a pair fails when x is even.

Five hundred minus three t is even exactly when t is even. So t has to be odd.

Now test five. Two t is a multiple of five only when t is a multiple of five.

Then five hundred minus three t is a multiple of five as well. So those pairs fail.

From one to one hundred sixty-six, half of the numbers are odd. That's eighty-three.

But we must remove the odd multiples of five: five, fifteen, twenty-five, up to one hundred sixty-five.

They have zero tens, one ten, two tens, up to sixteen tens. That's seventeen numbers.

Eighty-three minus seventeen is sixty-six. That's choice B!

## Solution 2: just the last digit

Here's a faster way to count. Look only at the last digit of the number called t.

Odd numbers that aren't multiples of five end in one, three, seven or nine.

So every block of ten has exactly four good numbers.

The numbers up to one hundred sixty fill sixteen blocks. Sixteen times four is sixty-four.

Six numbers are left. Only one hundred sixty-one and one hundred sixty-three are good.

Sixty-four plus two is sixty-six. It matches!

Pick this way when two and five are the only primes to avoid.

## Common traps

Choice D: eighty-three. That keeps every odd t, but forgets to test five.

Look at t equals five. We get four hundred eighty-five and ten, and five divides both!

Choice E: one hundred sixty-six. That counts every pair, and never tests for shared factors.

Choice C: sixty-seven. That's what you'd get by removing sixteen, one from every five odd numbers.

But sixteen groups of five odd numbers stop at one hundred fifty-nine. We still have to remove one hundred sixty-five!

Choice A: thirty-three. That's how many values of t are multiples of five. Those are all out!

## Your turn: a variant

Your turn! How many ordered pairs of positive whole numbers x and y make

two x plus five y equal one hundred ninety-six, and share no factor bigger than one?

Pause the video here and see what you get!

*(Pause and try it: 5 s countdown)*

Again y must be even, so y is two t. Then x is ninety-eight minus five t.

Nineteen trades leave x equal to three, so t runs from one to nineteen.

The only primes inside one hundred ninety-six are two and seven. So this time, five is harmless!

Even values of t fail, just like before. That leaves ten odd values.

Multiples of seven fail too. Up to nineteen, the only odd one is seven itself.

Ten minus one is nine. So there are nine ordered pairs!

## Recap

If x and y share a factor, it must also divide the total they build.

So test only the primes of that total, then count the pairs that pass.

Keep exploring!
