# 12 Beads, None Stuck Alone: How Many? | AMC 10 Counting

## The question

Line up twelve beads, amber or blue.

No bead may sit alone between two of the other color. How many rows?

Let's use letters: A for amber, B for blue. A string is twelve letters in a row.

How many strings contain neither A, B, A nor B, A, B as three letters in a row?

Choice A: two hundred thirty-three. Choice B: two hundred eighty-eight. Choice C: four hundred sixty-six.

Choice D: seven hundred fifty-four. Choice E: nine hundred thirty-two.

Hi, I'm Vantee.

In A, B, A, the middle letter is stuck alone. The same thing happens in B, A, B.

So every inside letter must match at least one of its neighbors.

The first and last letters have only one neighbor each. Those two ARE allowed to be alone.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Grow the String

Welcome back! Twelve letters is a lot, so let's start tiny and grow.

With one letter, there are two good strings. With two letters, all four strings are good.

Three letters make eight strings. Cross out A, B, A and B, A, B, and six are left.

Let's find a rule for growing. Look at the last two letters: they match, or they switch.

Case one: they match. Take any good string one letter shorter, and copy its last letter.

Copying is always safe. Each forbidden pattern ends in a switch, never in a match.

So this case has as many strings as the count one letter back.

Case two: they switch. Then the next-to-last letter must match the one before it.

Otherwise we'd switch twice in a row, and that makes A, B, A or B, A, B.

So take any good string two letters shorter. Copy its last letter, then switch.

This case has as many strings as the count two letters back.

Add the two cases. Each new count is the sum of the two counts before it!

Test it with three letters: four plus two is six. That matches our list!

Four letters: six plus four is ten. Five letters: ten plus six is sixteen.

Keep adding: twenty-six, forty-two, sixty-eight, one hundred ten.

Then one hundred seventy-eight, and two hundred eighty-eight. That's eleven letters.

One more step! Add two hundred eighty-eight and one hundred seventy-eight.

Twelve letters give four hundred sixty-six strings, choice C!

## Solution 2: Mark the Switches

Here's another way. Twelve letters in a row have eleven gaps between them.

Put a star in a gap if the letters switch, and a dot if they match.

A, B, A makes two stars side by side. So does B, A, B!

Now there's just one rule: no two stars next to each other.

Pick the first letter, and the stars and dots tell you all the rest.

So let's count the star patterns, then double, because there are two first letters.

Say there are two stars. That leaves nine dots, and they make ten seats for the stars.

One star per seat, so no two stars touch. That's ten choices, then nine choices.

But swapping the two stars changes nothing. So take half of ninety: forty-five patterns.

Each extra star means one dot fewer, so one seat fewer. Let's fill in the table.

With no stars, there is one pattern. One star gives eleven patterns. Two stars give forty-five patterns.

Three stars in nine seats: eighty-four. We divide by six, because three stars have six orders.

Four stars in eight seats: seventy. Five stars in seven seats: twenty-one.

Six stars in six seats: one pattern. Seven stars would get only five seats, so we stop.

The patterns add up to two hundred thirty-three. Double that: four hundred sixty-six again!

Growing is faster here. Stars are great when a question fixes the number of switches.

## Common traps

Choice A, two hundred thirty-three, counts only strings that start with A. We need both starts.

Choice B, two hundred eighty-eight, stops one step early, at eleven letters.

Choice D, seven hundred fifty-four, goes one step too far, to thirteen letters.

Choice E, nine hundred thirty-two, doubles our final count from Solution 1. But both first letters were already in it!

## Your turn: a variant

Your turn! This time, a string has ten letters, and it must begin with A, B.

The same two patterns are forbidden. How many strings are there?

Pause here, and grow it step by step!

*(Pause and try it: 5 s countdown)*

At two letters, we have just one string: A, B.

The third letter must be B, or we'd make A, B, A. So there's still just one string.

From here on, the same rule works: add the last two counts.

That gives two, three, five, eight, thirteen, and twenty-one, at nine letters.

Ten letters? Thirteen plus twenty-one is thirty-four strings!

## Recap

Remember this: to count long strings, try looking at how they END.

Copy, or copy then switch. That's why we added the last two counts.

Happy solving! I'll see you next time.
