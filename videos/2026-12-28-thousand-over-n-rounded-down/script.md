# Floor of 1000/n: How Many Values? | AMC 10-Style Level 4

## The question

More different answers: n up to thirty-one, or all bigger n? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: the floor of one thousand over n.

The floor means: round down to the nearest whole number.

Let n run from one to one thousand. How many different values appear?

Choice A, thirty-one. Choice B, thirty-two. Choice C, sixty-one.

Choice D, sixty-two. Or choice E, sixty-three.

So we get a list of one thousand answers, with lots of repeats.

We only count the DIFFERENT numbers on that list.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: big jumps, then tiny steps

Welcome back! Let's make a list and watch the values.

When n is one, we get one thousand. When n is two, we get five hundred.

When n is three, we get three hundred thirty-three. At the start, the values drop by hundreds.

Now the far end: every n from five hundred one up gives just one.

There, five hundred choices of n share ONE value. So the switch is somewhere in the middle.

It's near the square root. Thirty-one squared is nine hundred sixty-one, just under one thousand.

How big is the drop when n goes up by one? Subtract the two fractions.

Over the common bottom, n times n plus one, the tops subtract to just one thousand.

So the drop is one thousand over n times n plus one.

Check with n equals one: one thousand over two is five hundred. That's the drop we saw!

For n up to thirty-one, the bottom is at most thirty-one times thirty-two, nine hundred ninety-two.

One thousand over nine hundred ninety-two is more than one, just barely. So each drop is more than one!

A drop of more than one always changes the rounded-down value. No repeats!

So n from one to thirty-one gives thirty-one different values. The last one, at n equals thirty-one, is thirty-two.

From n equals thirty-two on, the bottom is at least thirty-two times thirty-three, one thousand fifty-six.

That's more than one thousand, so now each drop is LESS than one.

A drop of less than one can't skip a whole number. The value steps down by one, or stays.

At n equals thirty-two the value is thirty-one. At the very end, it's one.

Stepping down without skipping, we hit all thirty-one values from thirty-one down to one.

They're all below thirty-two, so none of them repeat the first group.

Thirty-one plus thirty-one is sixty-two. That's choice D!

So the guess? Trick question: it's a tie, thirty-one values each!

## Solution 2: flip it, find each value's n

Here's a second way: flip the question. Pick a value, then find every n that gives it.

Which n give the value ten? One thousand over n must be at least ten, but under eleven.

So n is bigger than one thousand over eleven, and n is at most one thousand over ten.

So n can be any whole number from ninety-one to one hundred. A whole window!

For a value v, the window's width is one thousand over v times v plus one. Same formula!

Up to v equals thirty-one, the width is more than one, so the window always holds a whole number.

Values thirty-two and up need n at most thirty-one, and their windows are narrower than one.

So each of the thirty-one choices of n gets its own value. Thirty-one plus thirty-one: sixty-two again!

When would you pick this one? When the question is whether a value can appear at all.

## Common traps

Choice A, thirty-one, counts only one of the two groups.

Choice B, thirty-two, is what you'd get counting the values up to n equals thirty-two, then stopping.

Choice C, sixty-one, is what you'd get taking one away, as if the two groups shared a value.

They don't. The first group stops at thirty-two, and the second starts at thirty-one.

Choice E, sixty-three, is what you'd get counting the value thirty-one twice, once in each group.

## Your turn: 500 over n

Your turn! Same question, with five hundred instead of one thousand.

How many different values does the floor of five hundred over n take, for n from one to five hundred?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 500 over n: the answer

Twenty-two squared is four hundred eighty-four, just under five hundred. So the switch is near there.

For n up to twenty-one, the bottom is at most twenty-one times twenty-two, four hundred sixty-two.

Those twenty-one drops are all more than one, so n up to twenty-two gives twenty-two different values.

From n equals twenty-two on, the bottom is at least twenty-two times twenty-three, five hundred six.

The value at twenty-two is twenty-two. Next comes twenty-one, then down to one: twenty-one more.

Twenty-two plus twenty-one is forty-three!

## Recap

To count the floors of a number over n, split near the number's square root.

Below it, every n gives a new value. Above it, the values walk down to one without skipping.

Count both groups, and never count a middle value twice. Keep exploring!
