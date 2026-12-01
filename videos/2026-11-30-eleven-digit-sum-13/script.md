# Six Digits, Sum 13, Divisible by 11 | AMC 10-Style Level 5

## The question

Six digits, digit sum thirteen, divisible by eleven.

More than two hundred, or fewer? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style question: how many six-digit numbers are divisible by eleven,

and have digits that add up to thirteen?

Is it one hundred ninety-eight, two hundred sixty-three, two hundred seventy-one, two hundred seventy-three, or three hundred forty-six?

Six digits means the first digit can't be zero.

All six digits must add to exactly thirteen, and the number must be a multiple of eleven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the eleven rule, then tables

Welcome back! First, the test for eleven. Number the places one to six, from the left.

Add the digits in the odd places: one, three and five. Then add the digits in the even places.

The number divides by eleven exactly when those two sums differ by zero, eleven, twenty-two, and so on.

It works because ten is eleven minus one, a hundred is ninety-nine plus one, and so on.

Now, the odd sum and the even sum together make thirteen.

Thirteen is odd, so the two sums can't be equal. Their difference can't be zero.

And the difference can't reach twenty-two, since it's at most thirteen. So it must be eleven.

Two numbers that add to thirteen and differ by eleven: twelve and one.

So one set of places adds to twelve, and the other adds to one. Two cases!

Example: nine hundred thirteen thousand. Its odd places give twelve, and its even places give one.

Case one: the odd places add to twelve, and the even places add to one.

The even places hold a single one and two zeros. The one can sit in any of three places: three ways.

Now the odd places: three digits adding to twelve, and the first can't be zero. Let's make a table.

First digit one: the other two add to eleven. Two and nine, up to nine and two. Eight ways.

First digit two: the other two add to ten. One and nine, up to nine and one. Nine ways.

First digit three: they add to nine. Zero and nine, up to nine and zero. Ten ways!

After that, each row loses one: nine, eight, seven, down to four ways when the first digit is nine.

Eight plus nine plus ten plus nine, down to four, makes sixty-six.

Sixty-six choices for the odd places, times three for the even places: one hundred ninety-eight.

Case two flips it: the odd places add to one, and the even places add to twelve.

The first digit can't be zero, so it must be the one. The odd places are one, zero, zero. Just one way.

The even places add to twelve, but now a zero CAN go first. Same table, plus a row for zero.

Zero first: the other two add to twelve. Three and nine, up to nine and three. Seven ways.

So that's sixty-six plus seven, seventy-three ways.

One hundred ninety-eight plus seventy-three makes

Two hundred seventy-one numbers! That's more than two hundred. Did your guess win?

## Solution 2: dots and dividers

Here's a faster way to count three digits that add to twelve.

Line up twelve dots and drop in two dividers. The three groups of dots are the three digits.

That's fourteen spots, and the dividers take two of them.

Fourteen choices, then thirteen, then halve it, since the dividers look alike: ninety-one.

But a group of ten or more dots isn't a digit. Say the first group has at least ten.

Set ten dots aside. The other two dots split three ways. Same trick: four times three over two, six ways.

Two groups can't both be that big. So six for each group makes eighteen bad ones.

Ninety-one minus eighteen is seventy-three. For the odd places, drop the seven with a zero first: sixty-six.

Same numbers as the tables! When would you pick this one? When totals get big and tables get long.

## Common traps

Choice A, one hundred ninety-eight, is case one alone. It forgets the flip, where the even places add to twelve.

Choice B, two hundred sixty-three, is eight short. That's what you'd get if case two's table lost a row of eight.

Choice D, two hundred seventy-three, is ninety-one times three: no bad groups removed, and no case two.

Choice E, three hundred forty-six, adds case two's seventy-three to that.

But ninety-one still counts a digit of twelve, or a zero up front. Those numbers don't exist!

## Your turn: four digits

Your turn! How many four-digit numbers are divisible by eleven and have digits that add up to thirteen?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four digits: the answer

Now the odd places are one and three, and the even places are two and four. Again, the sums are twelve and one.

Odd sum twelve: three and nine, up to nine and three. Seven ways. The one goes in either even place: two ways.

That's seven times two, fourteen.

Flip it: the first digit is one, place three is zero, and the even places add to twelve in seven ways.

Fourteen plus seven makes

Twenty-one numbers!

## Recap

The big idea: the eleven rule decides how the digit total splits between odd and even places.

Then count each split, and keep the first digit away from zero.

Now go try that four-digit puzzle again without me!
