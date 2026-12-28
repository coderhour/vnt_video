# 5 Rising Digits, 3 Divides It: How Many? | AMC 10 Counting

## The question

Grant forgot his five-digit padlock code. It climbs, and three divides it.

Hi, I'm Vantee.

How many five-digit numbers have digits that are strictly increasing from left to right,

and are divisible by three?

Thirty-six, thirty-nine, forty-two, forty-five, or one hundred twenty-six?

Each digit beats the one before, so none repeat.

Zero is out too: being smallest, it would have to go first.

The test for three: a number is a multiple of three exactly when its digit sum is.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! Say Grant's code uses seven, two, nine, four and one. What order must they go in?

Only one way: one two four seven nine. So each set of five digits makes exactly one number.

Nine digits, choose five: one hundred twenty-six sets in all. Which ones pass the test?

Here's the key. Sort the digits by remainder: how much is left after taking out threes.

Remainder zero: three, six, nine. Remainder one: one, four, seven.

Remainder two: two, five, eight. Three digits in every group.

Only the remainders matter now. They must add up to a multiple of three.

Go by how many digits come from the zero group. All three? Then two more digits finish the set.

A one and a two add to three. Works! Two ones make two, and two twos make four. Those fail.

Two from the zero group: three ones make three, and three twos make six. Both work!

Mixing ones and twos there makes four or five. Fail.

One from the zero group: two ones and two twos make six. Works!

Three of one kind and one of the other makes five or seven. Fail.

None from the zero group: three of one kind and two of the other makes seven or eight. Fail.

Four mixes work. Now count. All three from the zero group: just one way to pick them.

Then a one and a two: three choices times three choices, nine sets.

Two from the zero group: choose the one you leave out, so three ways.

With all three ones: three sets. With all three twos: three more.

One from the zero group, two of the three ones, two of the three twos. Three ways each time.

Three times three times three, twenty-seven sets.

Nine plus three plus three plus twenty-seven. The answer is

Forty-two! Choice C.

## Solution 2: the bump trick

No table this time. Put one to nine on a circle, and bump every digit one step forward.

Eight becomes nine, and nine wraps around to one. Every digit's remainder goes up by one.

With five digits, the total's remainder goes up by five, the same as up by two.

One two four five seven adds to nineteen, remainder one. Bump it: two three five six eight.

That adds to twenty-four, a multiple of three!

It's a perfect one-to-one swap: remainder zero to two, two to one, and one back to zero.

So the three kinds come in equal shares. A third of one hundred twenty-six: forty-two again!

When would you pick this? When the number of digits isn't a multiple of three.

## Common traps

Choice A, thirty-six, is what you'd get if you dropped the three-ones and three-twos mixes.

Choice B, thirty-nine, is what you'd get if you dropped just one of those two mixes.

Choice D, forty-five, is what you'd get if you multiplied their counts: three times three.

But it's one case OR the other, so add: three plus three is six, not nine.

Choice E, one hundred twenty-six, counts every climbing number and skips the test for three.

## Your turn

Your turn! How many six-digit numbers with strictly increasing digits are divisible by three?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

Same groups. Two whole groups always work: the remainders add to three, six or nine.

Three pairs of groups, so that's three sets.

Two from each group works too: three times three times three, twenty-seven sets.

Any other mix fails. Twenty-seven plus three. The answer is

Thirty!

No bump trick here: six digits push the remainder up six, right back where it started.

## Recap

So Grant has forty-two codes to try. Sort digits by remainder, then count the mixes that work.

Now go try the variant again without me!
