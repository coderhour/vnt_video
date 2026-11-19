# AMC 8 Practice: Repeating Digits Divisible by 88 — The 1001 Trick

## The question

Write three digits twice, and it's always a multiple of seven, eleven and thirteen!

Hi, I'm Vantee.

Here's the question. Write a block of three digits, then write it again.

Like one, two, three, then one, two, three. We call the block A B C.

How many six-digit numbers like this are multiples of eighty-eight?

Is it one hundred, one hundred eleven, or one hundred twelve?

Or is it one hundred thirteen, or one hundred twenty-five?

So the number is A B C, A B C. Its digits repeat in a block of three.

Six-digit means the first digit, A, can't be zero.

Our goal: count the blocks that make the whole number a multiple of eighty-eight.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the 1001 trick

Welcome back! Let's split one example into two parts.

One hundred twenty-three thousand, one hundred twenty-three is one hundred twenty-three thousand, plus one hundred twenty-three.

That's one hundred twenty-three times one thousand, plus one hundred twenty-three times one.

So it's one hundred twenty-three times one thousand one!

This works for every block. A B C, A B C equals A B C times one thousand one.

Now let's break both numbers into small factors.

One thousand one is seven times eleven times thirteen. And eighty-eight is eight times eleven.

Look! The eleven is already inside one thousand one. That part comes for free.

What about the eight? One thousand one is odd, so it has no twos to share.

So the eight must come from the block. A B C must be a multiple of eight.

Our job shrinks: count the three-digit multiples of eight.

Eight times twelve is ninety-six. That's only two digits, too small.

So the smallest is eight times thirteen, which is one hundred four.

Eight times one hundred twenty-five is one thousand. That's four digits, too big.

So the largest is eight times one hundred twenty-four, which is nine hundred ninety-two.

So the list runs eight times thirteen, eight times fourteen, all the way to eight times one hundred twenty-four.

To count from thirteen to one hundred twenty-four, take the difference and add one.

Why add one? One, two, three is three numbers, but three minus one is only two.

One hundred twenty-four minus thirteen is one hundred eleven. Plus one: one hundred twelve! Choice C.

## Solution 2: divisibility rules

Here's another way, with divisibility rules.

Eight and eleven share no factor. So a multiple of both is a multiple of eighty-eight.

The rule for eight: check the last three digits. Here, those are A B C!

The rule for eleven: subtract and add the digits in turn.

A minus B plus C minus A plus B minus C. Every letter cancels out, so we get zero!

Zero is a multiple of eleven, so the eleven test always passes. Again, only the eight matters!

Let's count a new way. Up to nine hundred ninety-nine, there are one hundred twenty-four multiples of eight.

Up to ninety-nine, there are twelve. Those blocks are too short, so take them away.

One hundred twenty-four minus twelve is one hundred twelve. Same answer!

When would you pick this one? When you know your divisibility rules by heart.

## Common traps

Choice E, one hundred twenty-five, is the trap from the start.

It's what you'd get if the block could start with zero: from zero up to nine hundred ninety-two.

But a block that starts with zero gives something like eight thousand eight. That's not six digits.

Choice B, one hundred eleven, is what you'd get if you forgot the plus one.

Choice D, one hundred thirteen, is what you'd get if you mixed both ways: minus twelve, AND plus one.

Choice A, one hundred, is too low. About one block in eight works: nine hundred divided by eight is about one hundred twelve, more than one hundred.

One more trap that isn't a choice: making A B C itself a multiple of eighty-eight.

That finds only ten blocks. It forgets the eleven that comes for free inside one thousand one.

So here's a great habit. When a block repeats, pull out the repeat as a factor first.

## Your turn: a variant

Your turn! How many six-digit numbers A B C, A B C are multiples of fifty-two?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Fifty-two is four times thirteen. Thirteen is inside one thousand one, so it's free!

One thousand one is odd, so the four must come from A B C.

The three-digit multiples of four run from one hundred to nine hundred ninety-six.

That's four times twenty-five, up to four times two hundred forty-nine.

Two hundred forty-nine minus twenty-five, plus one, is two hundred twenty-five!

## Recap

The big idea: writing a block twice multiplies it by one thousand one.

And one thousand one hands you a seven, an eleven and a thirteen for free.

So the block only has to supply the rest of the divisor.

Happy factoring, and see you at the next one!
