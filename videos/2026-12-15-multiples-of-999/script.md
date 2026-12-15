# Multiples of 999 With Digit Sum 27 | AMC 10-Style Level 5

## The question

Clementine found one. How many multiples of nine hundred ninety-nine have digit sum twenty-seven?

Hi, I'm Vantee.

Here's today's AMC 10-style question. How many positive multiples of nine hundred ninety-nine,

less than ten to the ninth, have digit sum twenty-seven?

Choice A: ninety-one thousand, one hundred twenty-five. Choice B: one hundred sixty-six thousand, three hundred seventy-five.

Choice C: five hundred thousand, five hundred. Choice D: one million, one thousand. Choice E: one million, one thousand, one.

Ten to the ninth is a one with nine zeros, so every number fits in nine digit spots. Short ones get zeros in front.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: three blocks

Welcome back! Let's cut the nine digits into three blocks of three: left, middle and right.

One thousand is nine hundred ninety-nine plus one. So it leaves remainder one when you divide by nine hundred ninety-nine.

One million is one thousand times one thousand, so it leaves remainder one too.

The number is left times a million, plus middle times a thousand, plus right.

Each of those leaves remainder one.

So it's a multiple of nine hundred ninety-nine exactly when its blocks add up to a multiple too.

The number is positive, and three blocks add to at most three times nine hundred ninety-nine.

So the block sum is nine hundred ninety-nine, one thousand nine hundred ninety-eight, or two thousand nine hundred ninety-seven.

Now the digit sum. Add the blocks column by column, and the digits just pile up. Until a carry!

Look: eight plus six is fourteen. The digits had sum fourteen, but fourteen has digit sum five.

A carry swaps ten in one column for a one next door. That's nine gone, every time.

So the number's digit sum is the block sum's digit sum, plus nine for every carry.

And all three block sums have digit sum exactly twenty-seven!

So the digit sum is never below twenty-seven. Exactly twenty-seven means no carries at all.

With no carries, the sum can't grow a fourth digit. So the blocks add to exactly nine hundred ninety-nine.

That means each column's three digits add to exactly nine. Like these: two, three, four. Three, one, five. Four, five, zero.

Any blocks like that work. So, how many ways can three digits add to nine? List them by top digit.

Top digit zero: the other two make nine in ten ways, from zero and nine up to nine and zero.

Top digit one: nine ways. Each step up loses one way, down to top digit nine with just one way.

Ten plus nine plus eight, all the way down to one, makes fifty-five.

Each column picks its digits on its own, so we multiply: fifty-five times fifty-five times fifty-five gives…

One hundred sixty-six thousand, three hundred seventy-five! That's choice B.

## Solution 2: dots and bars

Here's a faster way to get that fifty-five. Draw nine dots for the column's total of nine.

Drop in two bars. Dots before the first bar make the top digit, then the middle, then the bottom.

That's eleven spots: nine dots and two bars. Just choose which two spots get the bars.

Eleven times ten, over two because the bars look alike, is fifty-five again!

Pick this way to share a small total among a few places. With nine in all, no digit can go over.

## Common traps

Now the traps. Choice E counts every multiple of nine hundred ninety-nine below ten to the ninth.

That's what you'd get if you thought they all had digit sum twenty-seven. But all nines gives eighty-one!

Choice D is one less. That's what you'd get if you threw out only that all nines number.

Choice C counts every way three blocks can add to nine hundred ninety-nine, without checking for carries.

But nine, nine and nine hundred eighty-one add to nine hundred ninety-nine with a carry. Digit sum thirty-six!

Choice A is forty-five cubed. That's what you'd get if your dots and bars used ten spots instead of eleven.

## Your turn: a variant

Your turn! How many positive multiples of ninety-nine, less than one million, have digit sum eighteen?

Comment your count, then pause and try it!

*(Pause and try it: 5 s countdown)*

Let's check. One hundred leaves remainder one when you divide by ninety-nine. So cut six digits into three blocks of two.

The block sum can be ninety-nine, one hundred ninety-eight or two hundred ninety-seven, each with digit sum eighteen. So no carries again.

Each of the two columns adds to nine, in fifty-five ways. Fifty-five times fifty-five gives…

Three thousand twenty-five! Great work!

## Recap

Here's the big idea. For multiples of nine hundred ninety-nine, add the three digit blocks.

When you add the blocks, each carry drops the digit sum by nine.

No carries means each column adds to exactly nine.

Split a long number into blocks of three tonight, and add them up. Enjoy the blocks!
