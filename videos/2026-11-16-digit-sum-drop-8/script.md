# Digit Sum Drops by Eight | AMC 8-Style Level 5

## The question

Add one to a number, and its digit sum can go DOWN by eight.

Hi, I'm Vantee.

Let S of n be the sum of the digits of n.

For how many whole numbers n, from one to one thousand,

is S of n, minus S of n plus one, equal to eight?

Here are the five choices.

So we add one to n, then compare the two digit sums.

We want the digit sum to go DOWN, by exactly eight.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Watch the carry

Welcome back! Let's try a few numbers and watch what happens.

Twenty-three plus one is twenty-four. The digit sum goes from five to six. Up by one.

That's the usual story. Now try twenty-nine plus one. That makes thirty.

The digit sum goes from eleven to three. Down by eight!

Why? The nine turns into a zero. That's nine lost.

But the carry adds one to the tens digit. Lose nine, gain one: down by eight.

What about ninety-nine plus one? That's one hundred.

The digit sum goes from eighteen to one. Down by seventeen!

Two nines roll over. Lose nine twice, gain one. Eighteen minus one is seventeen.

And nine hundred ninety-nine plus one is one thousand. Twenty-seven down to one: down by twenty-six.

So the drop is exactly eight when n ends in a nine, but not in two nines.

Now let's count them, one block of a hundred at a time.

From one to ninety-nine: nine, nineteen, twenty-nine, all the way to eighty-nine.

The tens digit runs from zero to eight. That's nine numbers.

Ninety-nine is out, because it ends in two nines.

In the next block: one hundred nine, up to one hundred eighty-nine. Nine more.

Every block of a hundred works the same way, up to the nine hundreds.

That's ten rows, with nine numbers each. Ten times nine is ninety.

And one thousand? It becomes one thousand one, so its digit sum goes UP by one. It's out.

So the answer is ninety! Choice C.

## Solution 2: Count, then remove

Here's a faster way: count too many, then take some away.

First, count every number that ends in nine: nine, nineteen, up to nine hundred ninety-nine.

One out of every ten numbers ends in nine. One thousand over ten is one hundred.

But some of those end in two nines. They drop by seventeen or more, not eight.

Those end in ninety-nine: ninety-nine, one hundred ninety-nine, up to nine hundred ninety-nine.

That's one in each block of a hundred, so ten of them.

One hundred minus ten is ninety. Same answer!

When would you pick this one? When the range is huge, like one to a million.

## Common traps

Choice E, one hundred, counts every number ending in nine, even the ones ending in ninety-nine.

Choice D, ninety-nine, is what you'd get if you only removed nine hundred ninety-nine.

But ninety-nine and one hundred ninety-nine drop by seventeen. They're out too.

Choice B, eighty-nine, is what you'd get if you removed nine hundred ninety-nine twice:

Once with the ten numbers ending in ninety-nine, then once more on its own.

It's already one of those ten. Don't take it away twice!

Choice A, eighty-one, is what you'd get if you only counted three-digit numbers.

Nine hundreds digits, one to nine, times nine tens digits, zero to eight. That's eighty-one.

It misses the nine small ones: nine, nineteen, up to eighty-nine.

So here's a great habit: try small numbers first. They show you where the carry hides.

## Your turn: a variant

Your turn! From one to one thousand, for how many n does the digit sum drop by exactly seventeen?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

A drop of seventeen means exactly two nines roll over. Lose nine twice, gain one.

So n ends in ninety-nine, but not in nine hundred ninety-nine.

Ten numbers end in ninety-nine, one in each block of a hundred.

Remove nine hundred ninety-nine, which drops by twenty-six. Ten minus one is nine!

They are ninety-nine, one hundred ninety-nine, and so on, up to eight hundred ninety-nine.

## Recap

When you add one, every nine at the end of a number rolls over to zero.

Each of those nines loses nine, and the carry adds just one back. So count the nines at the end!

Next time you add one, watch out for the nines!
