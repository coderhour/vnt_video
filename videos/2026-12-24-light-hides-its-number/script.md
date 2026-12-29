# Two Lights, One Hidden Number | AMC 8-Style Level 4

## The question

Two lights just blinked together. One of them is hiding its number.

Hi, I'm Vantee.

Today's AMC 8-style puzzle: two lights blink together now, and next in thirty-six seconds.

One light blinks every twelve seconds. The other blinks every n seconds, and n is a whole number.

How many values of n are possible? One, two, three, four, or nine?

Next means the first time after now. So between now and thirty-six seconds, they never blink together.

And we aren't looking for n itself. We're counting how many values of n could work.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: list and test

Welcome back! The mystery light blinks now, and again at thirty-six seconds.

So equal jumps of n seconds land exactly on thirty-six. That means n divides thirty-six evenly.

Let's list the divisors in pairs: one and thirty-six, two and eighteen, three and twelve.

Then four and nine, and six times itself. After that, the pairs repeat. Nine divisors in all.

Now test them. The first light blinks at twelve, twenty-four, and thirty-six seconds.

One, two, three, four, six and twelve all divide twelve. So both lights would blink at twelve seconds.

That's too soon! Cross those six out.

Nine blinks at nine, eighteen, twenty-seven, and thirty-six. It misses twelve and twenty-four. It works!

Eighteen blinks at eighteen, then thirty-six. And thirty-six waits until thirty-six. Both work!

So the number of values of n is…

Three!

## Solution 2: what is missing?

Second way: use primes. Thirty-six is two times two times three times three.

Twelve is two times two times three. It has a single three, but thirty-six needs two threes.

The first meeting time is the least common multiple of twelve and n.

So the two threes must come from n. That makes n a multiple of nine.

And n divides thirty-six, which is nine times four. So n is nine times one, two, or four.

Nine, eighteen, thirty-six. The same three values!

When would you pick this one? When the list of divisors gets long.

## Common traps

Now the traps. Nine is what you get if you count every divisor of thirty-six and never test them.

Four keeps twelve on the list. But two lights that both blink every twelve seconds meet at twelve seconds.

Two is what you'd get if you left out thirty-six itself. But a light can blink every thirty-six seconds.

One is what you'd get if you stopped at nine, the first value that works. Test the whole list!

## Your turn: new lights

Your turn! Two lights blink together now, and next in FORTY-EIGHT seconds.

One blinks every sixteen seconds, the other every n seconds. How many whole numbers n are possible?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## New lights: the answer

The divisors of forty-eight are one, two, three, four, six, eight, twelve, sixteen, twenty-four, and forty-eight.

Cross out the ones that divide sixteen: one, two, four, eight, and sixteen. They'd meet too soon.

That leaves three, six, twelve, twenty-four, and forty-eight. All of them skip sixteen and thirty-two.

So the number of values of n is…

Five!

## Recap

The big idea: n must divide the meeting time, and bring the factor the other light is missing.

List the divisors, then cross out any that make the lights meet too soon.

Next time you see two blinking lights, count until they meet. Stay bright!
