# Six Digits, Sum 18, Divisible by 11 | AMC 10-Style Level 5

## The question

Six digits, digit sum eighteen, divisible by eleven.

More than three thousand, or fewer? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style question: how many six-digit numbers are divisible by eleven,

and have digits that add up to eighteen?

Is it four hundred ninety-five, two thousand twenty-five, two thousand four hundred seventy-five, three thousand twenty-five, or four thousand nine hundred fifty?

Six digits means the first digit can't be zero.

All six digits must add to exactly eighteen, and the number must be a multiple of eleven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the eleven rule, then tables

Welcome back! First, the test for eleven. Number the places one to six, from the left.

Add the digits in the odd places: one, three and five. Then add the digits in the even places.

The number divides by eleven exactly when those two sums differ by zero, eleven, twenty-two, and so on.

It works because ten is eleven minus one, a hundred is ninety-nine plus one, and so on.

Now, the odd sum and the even sum together make eighteen.

Could they differ by eleven? Then twice the smaller sum would be seven. But seven is odd, so no.

And the difference can't reach twenty-two, since it's at most eighteen. So it must be zero.

The two sums are equal, so each one is half of eighteen: nine.

Example: six threes in a row. The odd places add to nine, and so do the even places.

So we have two jobs: fill the odd places, then fill the even places.

Job one: the odd places add to nine, and the first digit can't be zero. Let's make a table.

First digit one: the other two add to eight. Zero and eight, up to eight and zero. Nine ways.

First digit two: the other two add to seven. Zero and seven, up to seven and zero. Eight ways.

Each column loses one way, down to first digit nine: the other two are both zero. Just one way.

Nine plus eight plus seven, all the way down to one, makes forty-five.

Job two: the even places also add to nine, but now a zero CAN go first. Add a column for zero.

Zero first: the other two add to nine. Zero and nine, up to nine and zero. Ten ways.

Forty-five plus ten makes fifty-five ways.

Any odd filling can go with any even filling, so we multiply: forty-five times fifty-five.

Forty-five times fifty is two thousand two hundred fifty. Forty-five times five is two hundred twenty-five.

Add those, and we get

Two thousand four hundred seventy-five numbers! That's fewer than three thousand. Did your guess win?

## Solution 2: dots and dividers

Here's a faster way to count three digits that add to nine.

Line up nine dots and drop in two dividers. The three groups of dots are the three digits.

That's eleven spots, and the dividers take two of them.

Eleven choices, then ten, then halve it, since the dividers look alike: fifty-five.

An empty group is a zero. And no group can pass nine dots, so every group is a real digit.

For the odd places, the first digit is at least one. So park one dot in the first group.

That leaves eight dots and two dividers: ten spots. Ten times nine over two is forty-five.

Same numbers as the tables! Pick this way when the total is nine or less.

## Common traps

Choice A, four hundred ninety-five, is what you'd get from nine first digits times fifty-five.

But places three and five can be filled in different ways, so nine is too few.

Choice B, two thousand twenty-five, is forty-five times forty-five. It bans a zero in place two, where zero is fine.

Choice D, three thousand twenty-five, is fifty-five times fifty-five. It lets the first digit be zero.

That counts ninety-nine thousand with a zero stuck in front. But that's really a five-digit number!

Choice E, four thousand nine hundred fifty, is what you'd get if you doubled for swapping the two sums.

But both sums are nine, so swapping them gives no new case.

## Your turn: four digits

Your turn! How many four-digit numbers are divisible by eleven and have digits that add up to ten?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four digits: the answer

Now the odd places are one and three, and the even places are two and four.

The difference is at most ten, so it can't be eleven. It's zero, and both sums are five.

Odd places: one and four, up to five and zero, since the first digit can't be zero. Five ways.

Even places: zero and five, up to five and zero. Six ways.

Five times six makes

Thirty numbers!

## Recap

The big idea: the eleven rule decides how the digit total splits between odd and even places.

Then count each group, keep the first digit away from zero, and multiply.

See you at the next one!
