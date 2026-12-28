# 12 Letters, H or T: HT Exactly 3 Times? | AMC 10 Counting

## The question

Twelve nights, one porch light: on or off.

It goes off exactly three times. How many patterns?

Write H for on and T for off, and here's today's puzzle.

A string of twelve letters is made, each letter H or T.

In how many strings does the pair H T, an H with a T right after it, appear exactly three times?

Is it three hundred thirty, four hundred sixty-two, nine hundred twenty-four,

one thousand seven hundred sixteen, or three thousand four hundred thirty-two?

Hi, I'm Vantee.

In this string, H T shows up here, here and here. Exactly three times, so it counts.

H T must be two neighbors, in that order. T H is a different pair.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the switches

Welcome back! Let's draw a bar wherever the letter changes. Call each bar a switch.

There are two kinds of switch: H T, and T H.

Think of the porch light. To go off again, it must come back on first.

So the switches take turns. Between two H T switches, there's always exactly one T H.

Three H T switches and two T H switches between them: at least five switches.

Are more switches allowed? Yes, but only at the ends.

If the string starts with T, one extra T H comes first.

If the string ends with H, one extra T H comes last.

Twelve letters have eleven gaps. The first letter and the gaps that switch give the whole string.

Now let's make four cases, by the first and last letter.

Starting with H, ending with T: five switches. So let's pick five of the eleven gaps.

Eleven times ten times nine times eight times seven picks five gaps in order.

Five gaps have one hundred twenty orders, so divide by that. Four hundred sixty-two.

Starting with T, ending with T: six switches, so leave out five gaps.

Leaving out five works just like picking five: four hundred sixty-two again.

Starting with H, ending with H: six switches too, so another four hundred sixty-two.

Starting with T, ending with H: both extras, seven switches. So leave out four gaps.

Eleven times ten times nine times eight, divided by twenty-four orders: three hundred thirty.

Three cases are four hundred sixty-two each. Now add the last case, three hundred thirty.

The total is one thousand seven hundred sixteen. Choice D!

## Solution 2: two extra letters

Four cases came from the messy ends. What if we fix the ends ourselves?

Write an extra T in front, and an extra H at the end.

Does that make a new H T? The front pair starts with T, and the end pair ends with H. So, never!

Now every string starts with T and ends with H. So the first and last switches are both T H.

Three H T switches, with a T H on both sides of each one: that's four T H switches.

So every string we want has exactly seven switches. No more cases!

Fourteen letters have thirteen gaps. Pick seven for the switches, or leave out six.

Multiply the six numbers from thirteen down to eight, then divide by seven hundred twenty orders.

That gives one thousand seven hundred sixteen again!

And every pick works. Start at T, change letters at each switch, then erase the two extras.

When would you pick this one? When the ends of a string keep splitting your count into cases.

## Common traps

Choice A, three hundred thirty, counts only the strings that start with T and end with H.

Choice B, four hundred sixty-two, is what you'd get if every string had to start with H and end with T.

Choice C, nine hundred twenty-four, is what you'd get if no string could end with H: just two cases of four hundred sixty-two.

Choice E, three thousand four hundred thirty-two, is what you'd get by picking seven gaps out of fourteen.

But fourteen letters have only thirteen gaps between them. That slip exactly doubles the count.

## Your turn: a twist

Your turn, with a twist! Now each string has eight letters, H or T.

In how many does the pair T H, a T with an H right after it, appear exactly two times?

Pause the video, and choose your two extra letters wisely!

*(Pause and try it: 5 s countdown)*

## The twist: the answer

Now a new T H is what we must avoid. So write H in front, and T at the end.

The first and last switches are now both H T.

Two T H switches, with an H T on both sides of each one: three H T switches. Five in all.

Ten letters have nine gaps. Pick five for the switches, or leave out four.

Nine times eight times seven times six, divided by twenty-four orders: one hundred twenty-six strings!

## Recap

The big idea: a string is just its first letter, plus the gaps where it switches.

Add extra letters to fix both ends, and four cases become one.

So that porch light has one thousand seven hundred sixteen patterns. Now go try the variant again without me!
