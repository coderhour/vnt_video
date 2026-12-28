# Digit Sum Drops by Seventeen | AMC 10-Style Level 4

## The question

Add one to a number, and its digit sum can go DOWN by seventeen.

Hi, I'm Vantee.

Let S of n be the sum of the digits of n.

How many positive integers n, up to ten thousand, satisfy this:

S of n plus one equals S of n, minus seventeen?

Here are the five choices.

So we add one to n, then compare the two digit sums.

We want the digit sum to go DOWN, by exactly seventeen.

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

Nine hundred ninety-nine plus one is one thousand. Twenty-seven to one: down by twenty-six.

Each nine at the end loses nine, the carry adds one back, and nothing else changes.

So the drop is exactly seventeen when n ends in two nines, but not in three.

Now let's count them, one block of a thousand at a time.

Below one thousand: ninety-nine, one hundred ninety-nine, up to eight hundred ninety-nine.

Call ninety-nine's hundreds digit zero. It runs from zero to eight. That's nine numbers.

Nine hundred ninety-nine is out, because it ends in three nines.

Next block: one thousand ninety-nine, up to one thousand eight hundred ninety-nine. Nine more.

Every block of a thousand works the same way, up to the nine thousands.

That's ten rows, with nine numbers each. Ten times nine is ninety.

And ten thousand? It becomes ten thousand one, so its digit sum goes UP by one. It's out.

So the answer is ninety! Choice D.

## Solution 2: Count, then remove

Here's a faster way: count too many, then take some away.

First, count every number ending in two nines: ninety-nine, one hundred ninety-nine, and so on.

That's one in every hundred numbers. Ten thousand over one hundred is one hundred.

But some of those end in three nines. They drop by twenty-six or more, not seventeen.

They start at nine hundred ninety-nine and end at nine thousand nine hundred ninety-nine.

That's one in each block of a thousand, so ten of them.

One hundred minus ten is ninety. Same answer!

When would you pick this one? When the range is huge, like one to a million.

## Common traps

Choice E, ninety-nine, is what you'd get if you only removed nine hundred ninety-nine.

But one thousand nine hundred ninety-nine ends in three nines too. All ten must go.

Choice C, eighty-nine, is what you'd get if you forgot ninety-nine, the only two-digit case.

Choice B, eighty-one, is what you'd get if you only counted four-digit numbers.

Nine thousands digits, one to nine, times nine hundreds digits, zero to eight. Eighty-one.

It misses the nine small ones: ninety-nine, up to eight hundred ninety-nine.

Choice A, seventy-two, is what you'd get if you also skipped zero as a hundreds digit.

That leaves eight hundreds digits, one to eight. Nine times eight is seventy-two.

But one thousand ninety-nine works too. Its digit sum drops from nineteen to two.

## Your turn: a variant

Your turn! This time, n goes from one to fifty thousand.

For how many n does the digit sum drop by exactly twenty-six?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

A drop of twenty-six means exactly three nines roll over. Lose nine three times, gain one.

So n ends in three nines, but not in four.

Fifty numbers end in three nines, one in each block of a thousand.

Five of those end in four nines, one in each block of ten thousand. They're out.

Fifty minus five is forty-five!

## Recap

When you add one, every nine at the end of a number rolls over to zero.

Each of those nines loses nine, and the carry adds just one back. So count the nines at the end!

See you at the next one!
