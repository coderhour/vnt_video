# Climbing Digits, Divisible by 9 | AMC 8-Style Level 5

## The question

Sophia's digits climb, like one three five seven. How many are multiples of nine?

Hi, I'm Vantee.

How many four-digit numbers have each digit larger than the one before it, like one three five seven,

and are divisible by nine? Eleven, twelve, fourteen, fifteen, or seventeen?

Climbing means every step goes up, so no digit repeats. Zero can't join: it would have to lead.

The test for nine: a number is divisible by nine when its digits add up to a multiple of nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count digit sets

Welcome back! Try four different digits: eight, two, five, one. How many ways can they climb?

Just one: one two five eight. Any other order steps down somewhere. One set, one number.

So we count digit sets instead. The four smallest digits, one two three four, add to ten.

The four biggest, six seven eight nine, add to thirty.

Multiples of nine go nine, eighteen, twenty-seven, thirty-six. Only eighteen and twenty-seven fit in between.

Start with eighteen. We'll sort the sets by their smallest digit.

Smallest digit one: the other three add to seventeen. One two six nine, one two seven eight.

One three five nine, one three six eight, one four five eight, one four six seven. That's six.

Smallest digit two: the rest add to sixteen. Two three four nine, two three five eight,

two three six seven, two four five seven. Four more.

Smallest digit three: the rest add to fifteen. Only three four five six.

Could the smallest digit be four? Then four, five, six, seven already make twenty-two. Too big!

Six plus four plus one makes eleven sets, all with total eighteen.

On to twenty-seven. If the smallest digit is two or less, the most we can reach is two plus seven plus eight plus nine: twenty-six.

Smallest digit three: the rest add to twenty-four. Only three seven eight nine.

Smallest four: only four six eight nine. Smallest five: only five six seven nine.

Smallest six? Six plus seven plus eight plus nine is thirty. Too big! So three sets.

Eleven sets plus three sets. The answer is

Fourteen! Choice C.

## Solution 2: the flip trick

Here's a faster way for the big total. Swap every digit for ten minus it.

One becomes nine, two becomes eight, and so on. The digits stay different, now falling.

Four digits, each flipped: the new total is forty minus the old one. So twenty-seven turns into thirteen.

Small totals are quick to list. Thirteen: one two three seven, one two four six, one three four five.

Flip them back: three seven eight nine, four six eight nine, five six seven nine. The same three sets!

When would you pick this? When a total sits near the top, flip it down to the bottom.

## Common traps

Choice A, eleven, is the total-eighteen list alone. The three sets with total twenty-seven got left behind.

Choice B, twelve, is what you'd get if you stopped after the first big set, three seven eight nine.

Choice D, fifteen, is what you'd get with one repeat sneaking in, like two two five nine. Flat steps don't climb!

Choice E, seventeen, is what you'd get if you also counted the sets that total nine. Each one needs a zero.

Zero one two six, zero one three five, zero two three four: three more. But zero can't lead!

## Your turn: three digits

Your turn! How many three-digit numbers with climbing digits, like one four seven, are multiples of nine?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Three digits: the answer

Same key: each set of three digits makes one number. Totals run from six up to twenty-four.

Three digits can total nine or eighteen. Total nine first: one two six, one three five, two three four. Three sets.

For eighteen, go by the smallest digit. One or two: one eight nine, two seven nine.

Three: three six nine, three seven eight. Four: four five nine, four six eight. Five: five six seven.

Two, two, two, one. That makes seven sets.

Three plus seven. The answer is

Ten!

## Recap

Remember: climbing digits leave no choice about order. Pick the set, and the number builds itself.

So find every total the digits can reach, then count the sets for each one.

Next time you spot a climbing number, add its digits and test it for nine. Catch you on the next climb!
