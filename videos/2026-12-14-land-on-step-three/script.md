# Random Climb, 6 Steps: Step 3 or Skip? | AMC 8 Probability

## The question

Lily picks a random way up six porch steps. Does she touch step three?

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Lily climbs six steps, going up one or two steps each move.

She picks one of all the possible ways at random. Every way is equally likely.

What is the probability that she stands on step three?

The choices: three over thirteen, one over two, eight over thirteen, nine over thirteen, or ten over thirteen.

Write a climb as its moves in order, like two, one, two, one. Each different list is a different way.

Standing on step three means one of her moves ends there.

A jump from two to four doesn't count.

Careful: it's every WAY that's equally likely. She doesn't flip a coin at each step.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count, then split

Welcome back! First, how many ways up are there? Let's count the ways to reach each step.

Step one: just one way. Step two: two ways, one plus one, or a single two.

Step three: one plus one plus one, one plus two, or two plus one. Three ways.

Why? Her last move into a step is one step or two. So add the ways to the two steps below.

Step four: three plus two, five. Step five: five plus three, eight.

Step six: eight plus five, thirteen. Lily has thirteen equally likely ways up.

Now, which ways stand on step three? Cut each of those climbs in two, right at step three.

The first part takes her from the floor to step three. We already found three ways.

From step three to step six is a fresh three-step staircase, so three ways again.

Any first part can go with any second part. Three times three is nine climbs.

And each climb through step three cuts in only one way, so nothing is counted twice.

Divide the good ways by all the ways. The probability is

Nine over thirteen! That's choice D.

## Solution 2: count the jumps

Here's another route: count the climbs that MISS step three, and take them away.

To skip step three, she must stand on step two, then jump two steps to step four.

Two ways reach step two. From step four, two ways finish: one plus one, or a single two.

Two times two is four climbs that jump over step three.

Thirteen minus four is nine. The same nine climbs, the same answer!

When would you pick this one? When the misses are fewer and easier to list than the hits.

## Common traps

Now the traps. Three over thirteen counts only the ways to reach step three.

But each of those three can finish in three ways.

You must multiply by the number of ways to go on from step three.

One over two is what you'd get if you said: she lands on step three or jumps over it, two cases.

But those two cases aren't equally likely. Nine climbs land, and only four jump.

Ten over thirteen is what you'd get if you counted the floor as step one, so you really found step two.

Step two: two ways up, times five ways from two to six, is ten. Right method, wrong step.

Eight over thirteen is what you'd get for step five instead: eight ways up, one way on.

## Your turn: seven steps

Your turn! Now Lily's staircase has seven steps. Same moves: one or two steps each.

Every way is equally likely. What is the probability that she stands on step four?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Seven steps: the answer

Keep counting! Step seven has eight plus thirteen, twenty-one ways.

Up to step four: five ways. From four to seven is three steps: three ways.

Five times three is fifteen.

Check with the misses: three ways to step three, times two ways from five to seven, is six. Twenty-one minus six is fifteen.

Fifteen over twenty-one. Divide the top and the bottom by three, and you get

Five over seven!

## Recap

The big idea: to pass through a step, multiply the ways up to it by the ways on from it.

Then divide by all the ways, and you have the probability.

Count your own front steps tonight, and I'll see you on the next climb!
