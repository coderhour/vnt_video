# Multiples of 37 With Digit Sum 9 | AMC 10-Style Level 5

## The question

Under a million, how many multiples of thirty-seven have digits that add to nine? Guess now!

Hi, I'm Vantee.

Here's today's AMC 10-style question. How many positive integers less than one million

are divisible by thirty-seven and have digits that add up to nine?

Choice A: forty-eight. Choice B: fifty-six. Choice C: sixty-three.

Choice D: sixty-four. Choice E: seventy-two.

Every number below one million fits in six digit spots. Short ones get zeros in front.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two blocks

Welcome back! Start with the nine. When digits add to nine, the number is a multiple of nine.

It's a multiple of thirty-seven too. Nine and thirty-seven share no factor except one.

So it's a multiple of nine times thirty-seven, which is three hundred thirty-three.

Now cut the six digits into two blocks of three: left and right.

One thousand is nine hundred ninety-nine plus one, and nine hundred ninety-nine is three times three hundred thirty-three.

So one thousand leaves remainder one when you divide by three hundred thirty-three.

The number is left times a thousand, plus right. So it has the same remainder as left plus right.

That means left plus right must be a multiple of three hundred thirty-three.

Now the digit sum. Add the blocks column by column, and the digits just pile up. Until a carry!

Look: eight plus six is fourteen. The digits had sum fourteen, but fourteen has digit sum five.

A carry swaps ten in one column for a one next door. That's nine gone, every time.

Our digits only add to nine. One carry would leave a digit sum of zero!

But the block sum is positive, so its digit sum can't be zero. That means no carries at all.

With no carries, the block sum has at most three digits, and those digits still add to nine.

The possible sums are three hundred thirty-three, six hundred sixty-six and nine hundred ninety-nine.

Their digit sums are nine, eighteen and twenty-seven. So the blocks add to exactly three hundred thirty-three.

So each column's two digits add to three. Like these: one and two, two and one, zero and three.

That's one hundred twenty and two hundred thirteen, so the number is one hundred twenty thousand, two hundred thirteen.

How many ways can two digits add to three? Top digit zero, one, two or three. That's four ways.

Each column picks its digits on its own, so we multiply: four times four times four gives…

Sixty-four! That's choice D.

## Solution 2: build the left block

Here's another way to count. Build the number from its left block.

The blocks add to three hundred thirty-three, so once you pick the left block, the right block is forced.

Pick left digits from zero to three. Left one hundred two forces right two hundred thirty-one.

Each right digit is three minus the digit above it, so all six digits always add to nine.

What about a bigger left digit? One hundred forty forces one hundred ninety-three. Those digits add to eighteen!

Any left digit above three forces a borrow, and each borrow adds nine to the digit sum. Too big!

So each of the three left digits has four choices. Four times four times four is sixty-four again!

Pick this way when you want to write out the actual numbers.

## Common traps

Now the traps. Choice A counts only six-digit numbers.

Then the first digit can't be zero, so it's three times four times four. But ten thousand, three hundred twenty-three works too!

Choice C leaves out one number: three hundred thirty-three itself. Its left block is all zeros, and it counts.

Now look at numbers made only of zeros and threes, like three hundred three thousand, thirty.

Each column has two ways to do that, zero over three or three over zero. Two times two times two is eight.

Choice B is what you'd get if you left out those eight.

Choice E is what you'd get if you counted those eight twice.

## Your turn: a variant

Your turn! How many positive integers less than one million are divisible by thirty-seven

and have digits that add up to six?

Comment your count, then pause and try it!

*(Pause and try it: 5 s countdown)*

Let's check. Digits that add to six make a multiple of three. Three times thirty-seven is one hundred eleven.

Nine hundred ninety-nine is nine times one hundred eleven. So the two blocks add to a multiple of one hundred eleven.

A carry would take away nine, and we only have six. So no carries again.

The block sum has digit sum six, so it must be two hundred twenty-two.

Each column adds to two, in three ways. Three times three times three gives…

Twenty-seven! Great work!

## Recap

Here's the big idea. When one thousand leaves remainder one, cut the number into blocks of three and add them.

When you add the blocks, each carry drops the digit sum by nine.

So a digit sum of nine or less means no carries, and you can count column by column.

Now go try the variant again without me!
