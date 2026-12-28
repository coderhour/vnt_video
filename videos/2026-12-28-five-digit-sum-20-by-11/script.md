# Five Digits, Sum 20, Divisible by 11 | AMC 10-Style Level 5

## The question

There are ninety thousand five-digit numbers.

Just a few hundred of them meet both of today's tests. How many are there?

Hi, I'm Vantee.

Today's AMC 10-style question: how many five-digit numbers have digit sum twenty,

and are divisible by eleven?

Is it four hundred five, four hundred fifty, four hundred eighty-six, four hundred ninety-five, or five hundred forty?

Digit sum twenty means all five digits add up to exactly twenty.

The number must also be a multiple of eleven, and its first digit can't be zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the eleven rule, then a table

Welcome back! First, the test for eleven. Number the places one to five, from the left.

Add the digits in the odd places: one, three and five. Then add the digits in the even places.

The number divides by eleven exactly when those two sums differ by zero, eleven, twenty-two, and so on.

It works because ten is eleven minus one, a hundred is ninety-nine plus one, and so on.

Now, the odd sum and the even sum together make twenty.

Say they differed by eleven. Then one sum would be odd and one even, so the total would be odd.

But twenty is even. So the difference can't be eleven.

And it can't reach twenty-two, since it's at most twenty. So it must be zero.

Two equal sums that make twenty: ten and ten. Just one case!

Example: fourteen thousand two hundred sixty-seven. Its odd places give ten, and its even places give ten.

Start with the odd places: three digits adding to ten, and the first can't be zero. Let's make a table.

First digit one: the other two add to nine. Zero and nine, up to nine and zero. Ten ways.

First digit two: the other two add to eight. Zero and eight, up to eight and zero. Nine ways.

Each time the first digit goes up by one, the row loses one way.

So eight, seven, and so on, down to two ways when the first digit is nine.

Ten plus nine plus eight, all the way down to two, makes fifty-four.

Now the even places: two digits that add to ten.

Could one of them be zero? Then the other would be ten, and ten isn't a digit.

So it's one and nine, two and eight, all the way to nine and one. Nine ways.

Any odd-place choice goes with any even-place choice, so multiply. Fifty-four times nine makes

Four hundred eighty-six numbers!

## Solution 2: dots and dividers

Here's a way to count the odd places without a table.

Line up ten dots for the total. The first digit needs at least one, so give it one dot now.

Nine dots are left. Drop in two dividers to share them among the three digits.

That's eleven spots, and the dividers take two of them.

Eleven choices, then ten, then halve it, since the dividers look alike: fifty-five.

Just one of those is bad: all nine dots go to the first digit, and it becomes ten.

Fifty-five minus one is fifty-four. Same as the table! Times nine makes four hundred eighty-six again.

When would you pick this one? When totals get big and tables get long.

## Common traps

Choice A, four hundred five, is what you'd get if every row of the table skipped its pair starting with zero.

Then the rows are nine, eight, down to one. They make forty-five, and forty-five times nine is four hundred five.

Choice B, four hundred fifty, is fifty times nine. That's what you'd get if the table lost its row of four.

Choice D, four hundred ninety-five, is fifty-five times nine. It lets the first digit be ten.

Choice E, five hundred forty, is fifty-four times ten. That's what you'd get with ten ways for the even places,

by counting zero with ten. But ten isn't a digit!

## Your turn: digit sum eight

Your turn! How many five-digit numbers have digit sum eight, and are divisible by eleven?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Digit sum eight: the answer

The two sums make eight, so they can't differ by eleven. They must be equal: four and four.

Odd places first. With first digit one, the other two add to three: four ways.

Then three ways, two ways and one way, as the first digit goes up to four. That's ten in all.

Even places add to four: zero and four, up to four and zero. Five ways. This time, zero is fine!

Ten times five makes

Fifty numbers!

## Recap

The big idea: the eleven rule decides how the digit total splits between odd and even places.

Then count each set of places, keep the first digit away from zero, and multiply.

Keep exploring!
