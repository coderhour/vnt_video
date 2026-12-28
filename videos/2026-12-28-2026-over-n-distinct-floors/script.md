# Floor of 2026/n: How Many Values? | AMC 10-Style Level 4

## The question

Two thousand twenty-six divisions, all rounded down. Fewer than one hundred different answers!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: the floor of two thousand twenty-six over n.

The floor means: round down to the nearest whole number.

Let n run from one to two thousand twenty-six. How many different values appear?

Choice A, forty-four. Choice B, forty-five. Choice C, eighty-eight.

Choice D, eighty-nine. Or choice E, ninety.

So we get a list of two thousand twenty-six answers, with lots of repeats.

We only count the DIFFERENT numbers on that list.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: big jumps, then tiny steps

Welcome back! Let's make a list and watch the values.

When n is one, we get two thousand twenty-six. When n is two, we get one thousand thirteen.

When n is three, we get six hundred seventy-five. At the start, the values drop by hundreds.

Now the far end: every n from one thousand fourteen up gives just one.

There, more than one thousand choices of n share ONE value. So the switch is somewhere in the middle.

It's near the square root. Forty-five squared is two thousand twenty-five, just under two thousand twenty-six.

How big is the drop when n goes up by one? Subtract the two fractions.

Over the common bottom, n times n plus one, the tops subtract to just two thousand twenty-six.

So the drop is two thousand twenty-six over n times n plus one.

Check when n is one: two thousand twenty-six over two is one thousand thirteen. That's the drop we saw!

For n up to forty-four, the bottom is at most forty-four times forty-five, which is one thousand nine hundred eighty.

Two thousand twenty-six over one thousand nine hundred eighty is more than one. So each drop is more than one!

A drop of more than one always changes the rounded-down value. No repeats!

So n from one to forty-five gives forty-five different values. The last one, when n is forty-five, is forty-five.

Once n reaches forty-five, the bottom is at least forty-five times forty-six, two thousand seventy.

That's more than two thousand twenty-six, so now each drop is LESS than one.

A drop of less than one can't skip a whole number. The value steps down by one, or stays.

When n is forty-six, the value is forty-four. At the very end, it's one.

Stepping down without skipping, we hit all forty-four values from forty-four down to one.

They're all below forty-five, so none of them repeat the first group.

Forty-five plus forty-four is eighty-nine. That's choice D!

## Solution 2: flip it, find each value's n

Here's a second way: flip the question. Pick a value, then find every n that gives it.

Which choices of n give the value ten? The fraction must be at least ten, but under eleven.

So n is bigger than two thousand twenty-six over eleven, and at most two thousand twenty-six over ten.

So n can be any whole number from one hundred eighty-five to two hundred two. A whole window!

For a value v, the window's width is two thousand twenty-six over v times v plus one. Same formula!

Up to v equals forty-four, the width is more than one, so the window always holds a whole number.

Values forty-five and up need n to be at most forty-five, and their windows are narrower than one.

So each of those forty-five choices of n gets its own value. Forty-four plus forty-five: eighty-nine again!

When would you pick this one? When the question is whether a value can appear at all.

## Common traps

Choice A, forty-four, counts only the small values, one to forty-four.

Choice B, forty-five, counts only the values for n up to forty-five, and forgets the small values.

Choice C, eighty-eight, is what you'd get stopping the first group when n is forty-four.

That leaves out forty-five, a value we only get when n is forty-five.

Choice E, ninety, is what you'd get counting forty-five in both groups.

But forty-five belongs to the first group only. Every bigger n gives forty-four or less.

## Your turn: 300 over n

Your turn! Same question, with three hundred instead of two thousand twenty-six.

How many different values does the floor of three hundred over n take, for n from one to three hundred?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 300 over n: the answer

Seventeen squared is two hundred eighty-nine, just under three hundred. So the switch is near seventeen.

For n up to sixteen, the bottom is at most sixteen times seventeen, two hundred seventy-two.

So drops are more than one: seventeen different values, the smallest being seventeen.

Once n reaches seventeen, the bottom is at least seventeen times eighteen, three hundred six.

So the values walk down without skipping. The new ones are sixteen down to one. That's sixteen more.

Seventeen plus sixteen is thirty-three!

## Recap

For the floor of a number over n, split near that number's square root.

Up to there, every n gives a new value. After that, values step down to one without skipping.

Count both groups, and never count the middle value twice. Happy solving!
