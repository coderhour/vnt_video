# Eleven Times the Digit Sum | AMC 8-Style Level 4

## The question

Add three digits, multiply by eleven. Do you ever land back home?

Hi, I'm Vantee.

How many three-digit numbers are equal to eleven times the sum of their digits?

Choice A: zero. Choice B: one. Choice C: two. Choice D: three. Choice E: nine.

So add up the digits, multiply by eleven, and you must land back on the number.

Try one hundred. Its digits add to one, and eleven times one is eleven. No match.

The first digit can't be zero, but the other two digits can.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: check the multiples of 11

Welcome back! Every number that works is eleven times something, so it's a multiple of eleven.

Which multiples? The digit sum is at most nine plus nine plus nine, twenty-seven.

And eleven times nine is ninety-nine, too small. So the digit sum is at least ten.

So let's make a list: eleven times ten, all the way up to eleven times twenty-seven.

Eleven times ten is one hundred ten. Its digits add to two, but we need ten. That's eight short.

Eleven times eleven is one hundred twenty-one. Its digits add to four, but we need eleven. Seven short.

See the pattern? If nothing carries, adding eleven bumps two digits up by one. The digit sum grows by two.

But the target grows by just one. So the gap shrinks by one each step.

At eleven times eighteen, the gap is gone: one hundred ninety-eight. One plus nine plus eight is eighteen!

Keep going. The next step carries. Two hundred nine: its digits add to eleven, but we need nineteen. Eight short.

One more carry: two hundred twenty adds to four, but we need twenty. Now it's sixteen short.

The gap shrinks by one each step again, but the list stops at two hundred ninety-seven, still nine short.

So the number of three-digit numbers that work is

Just one. That's choice B.

## Solution 2: place value

Now a faster way, with place value. Call the three digits a, b and c.

The number is one hundred a, plus ten b, plus c. Its digit sum is a plus b plus c.

So one hundred a plus ten b plus c equals eleven a plus eleven b plus eleven c.

Move like terms together: eighty-nine a equals b plus ten c.

Digits stop at nine, so the right side is at most nine plus ninety, ninety-nine.

If a were two or more, the left side would be at least one hundred seventy-eight. Too big! So a is one.

Now ten c plus b is eighty-nine. The tens digit of eighty-nine is c, so c is eight. The ones digit is b, so b is nine.

That's one hundred ninety-eight again. Pick this way when the list of multiples gets long.

## Common traps

Choice A, zero, is what you'd get if you gave up after the first few misses.

Choice C, two, is what you'd get if you counted two hundred ninety-seven too, because its digits also add to eighteen.

But eleven times eighteen is one hundred ninety-eight, not two hundred ninety-seven.

Choice D, three, is too many. The first digit must be one, and then only one pair fits b and c.

Choice E, nine, is how many multiples of eleven run from one hundred ten to one hundred ninety-eight.

But eight of those nine fail the digit check.

## Your turn: thirteen times

Your turn! How many three-digit numbers equal thirteen times the sum of their digits?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Thirteen times: the answer

Same moves. One hundred a plus ten b plus c equals thirteen times a plus b plus c.

That gives eighty-seven a equals three b plus twelve c. Divide by three: twenty-nine a equals b plus four c.

The right side is at most nine plus thirty-six, forty-five. So a is one, and b plus four c is twenty-nine.

If c is four or less, b is thirteen or more. If c is eight or more, four c is too big.

So the digit c is five, six or seven: one hundred ninety-five, one hundred fifty-six, one hundred seventeen. The count is

Three!

## Recap

Write the number with place value, pull like terms together, and see which digits fit.

Now pick your own multiplier and test it. Happy hunting!
