# Triples Adding to 20 With No Common Factor | AMC 10-Style Level 5

## The question

Three whole numbers sum to twenty.

Which wins: a shared factor, or none? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: how many ordered triples x, y, z of positive integers add up to twenty,

and have no common factor greater than one?

The choices: one hundred thirty-two, one hundred thirty-five, one hundred thirty-eight,

one hundred sixty-eight, or one hundred seventy-one.

Ordered means order matters: one, two, seventeen and two, one, seventeen are different triples.

Four, six, ten is out: the number two divides all three of them.

But three, six, eleven is fine. Three and six share a factor, but eleven doesn't join in.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count all, remove the bad

Welcome back! Our strategy: count everything first, then remove the triples we don't want.

Picture twenty dots in a row. There are nineteen gaps between them.

Drop two dividers into two different gaps: three groups, each with at least one dot.

Nineteen choices for the first divider, eighteen for the second.

The order we drop them in doesn't matter, so divide by two: one hundred seventy-one triples.

Now, which triples are bad? Say some number d divides x, y and z.

Then d also divides their sum, twenty.

So any shared factor bigger than one has two or five inside it. We only check those two primes.

The first bad group: all three numbers are even.

Cut each one in half. Now they're positive and add up to ten.

Ten dots, nine gaps: nine times eight, over two, is thirty-six.

A triple like four, then eight, then eight is all multiples of four, so it's already inside these thirty-six.

The second bad group: all three numbers are multiples of five.

Divide by five, and they add up to four.

Four dots, three gaps: three times two, over two, is three. That's five, five, ten in any order.

Could a triple be in both bad groups? Then all three numbers are multiples of ten.

Three multiples of ten add up to at least thirty. Too big! So no triple is removed twice.

One hundred seventy-one, minus thirty-six, minus three. That's one hundred thirty-two!

The answer is A, one hundred thirty-two.

And your guess? Thirty-nine triples share a factor, and one hundred thirty-two don't.

## Solution 2: sort into buckets

Here's a second way: sort all one hundred seventy-one triples into buckets.

Each triple goes in the bucket of its greatest common factor, which must divide twenty.

So the buckets are labeled one, two, four, five, ten and twenty.

Buckets ten and twenty are empty: those triples would add up to at least thirty.

Bucket five: divide by five, and the sum is four. Those three triples share nothing.

Bucket four: divide by four, and the sum is five.

That's one, one, three or one, two, two, in any order. Six triples, none sharing a factor.

Bucket two: divide by two, and the sum is ten. That's thirty-six triples.

Six of them can be cut in half again, to a sum of five: those are bucket four's six. Bucket two holds thirty.

Bucket one gets everything else: one hundred seventy-one, minus thirty, minus six, minus three.

That's one hundred thirty-two again!

When would you pick this way? When you want to see that every triple lands in exactly one place.

## Common traps

Choice B, one hundred thirty-five, is what you'd get by removing only the even triples.

Choice C, one hundred thirty-eight, is what you'd get by adding the three back, not removing them.

Adding back only fixes double counting, and here nothing was removed twice.

Choice D, one hundred sixty-eight, is what you'd get by removing only the multiples of five.

Choice E, one hundred seventy-one, counts every triple, with no condition at all.

## Your turn: a variant

Now you try. How many ordered triples of positive integers add up to eighteen,

with no common factor greater than one?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Seventeen gaps: seventeen times sixteen, over two, is one hundred thirty-six triples.

Eighteen's primes are two and three.

All even: halve them, and the sum is nine. Eight times seven, over two, is twenty-eight.

All multiples of three: divide by three, and the sum is six. Five times four, over two, is ten.

Both means multiples of six: only six, six, six. It got removed twice, so add it back once!

One hundred thirty-six, minus twenty-eight, minus ten, plus one. That's ninety-nine.

## Recap

Count every triple, then remove the ones that share each prime of the total.

If a triple got removed twice, add it back once.

Keep exploring, and I'll see you next time!
