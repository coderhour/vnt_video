# Heads Then Tails, 3 Times in 10 Flips | AMC 10 Counting

## The question

Ten nights, one porch light: on or off.

It goes off exactly three times. How many patterns?

Swap the light for a coin, and here's today's puzzle.

A coin is flipped ten times, and the results are written in order.

How many strings contain H T, a head followed directly by a tail, exactly three times?

Is it one hundred twenty, one hundred sixty-five, two hundred ten,

three hundred thirty, or four hundred sixty-two?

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

Ten letters have nine gaps. Know the first letter and which gaps switch, and you know the whole string.

Now let's make four cases, by the first and last letter.

Starting with H, ending with T: five switches. Picking five of nine gaps is the same as leaving out four.

Nine times eight times seven times six. Divide by twenty-four, the number of orders for four gaps. One hundred twenty-six.

Starting with T, ending with T: six switches, so leave out three gaps.

Nine times eight times seven, divided by six orders: eighty-four.

Starting with H, ending with H: six switches again, so another eighty-four.

Starting with T, ending with H: both extras, seven switches. Leave out two gaps: nine times eight, over two. Thirty-six.

Add the four cases: one hundred twenty-six, eighty-four, eighty-four and thirty-six.

The total is three hundred thirty. Choice D!

## Solution 2: two extra letters

Four cases came from the messy ends. What if we fix the ends ourselves?

Write an extra T in front, and an extra H at the end.

Does that make a new H T? In front, any new pair starts with T. At the end, it ends with H. So, never!

Now every string starts with T and ends with H. So the first and last switches are both T H.

Three H T switches, with a T H on both sides of each one: that's four T H switches.

So every string we want has exactly seven switches. No more cases!

Twelve letters have eleven gaps. Pick seven for the switches, or leave out four.

Eleven times ten times nine times eight, divided by twenty-four: three hundred thirty again!

And every pick works. Start at T, change letters at each switch, then erase the two extras.

When would you pick this one? When the ends of a string keep splitting your count into cases.

## Common traps

Choice A, one hundred twenty, counts only the strings that start with T: eighty-four plus thirty-six.

Choice C, two hundred ten, counts only the strings that start with H: one hundred twenty-six plus eighty-four.

Each one is only part of the job. Together they make three hundred thirty.

Choice B, one hundred sixty-five, picks only three of the eleven gaps, for the H T switches.

But the T H switches need gaps of their own!

Choice E, four hundred sixty-two, is what you'd get by picking five of the eleven gaps.

Five forgets the first and last T H. With the two extra letters on, it's always seven.

## Your turn: a twist

Your turn, with a twist! Flip a coin seven times.

How many strings contain T H, a tail followed directly by a head, exactly two times?

Pause the video, and choose your two extra letters wisely!

*(Pause and try it: 5 s countdown)*

## The twist: the answer

Now a new T H is what we must avoid. So write H in front, and T at the end.

The first and last switches are now both H T.

Two T H switches, with an H T on both sides of each one: three H T switches. Five in all.

Nine letters have eight gaps. Picking five is the same as leaving out three.

Eight times seven times six, divided by six orders: fifty-six strings!

## Recap

The big idea: a string is just its first letter, plus the gaps where it switches.

Add extra letters to fix both ends, and four cases become one.

So that porch light has three hundred thirty patterns. Happy solving!
