# AMC 10 Core Strategy: States and first steps

## The strategy

You and a friend take turns flipping a coin. First head wins.

You flip first. What's your chance?

Hi, I'm Vantee.

This game could go on and on, yet one short equation solves it. The strategy: states and first steps.

## When to use it

Signal one: the word until. They play until someone wins, or a bug walks until it gets home.

Signal two: random moves between just a few situations, and you can come back to one.

Signal three: it asks for the chance to end somewhere, or the average number of steps.

## How it works

Step one: list the states, the situations you can be in. Give each one a letter.

Step two: merge twins. States with the same future can share one letter.

Step three: from each state, take just one step, and write an equation. Step four: solve.

Let's try it on our coin game. Call p your chance of winning when it's your turn to flip.

Take one step. Heads, with chance one half, and you win at once.

Tails, and your friend flips. If that's heads, you lose.

But if it's tails again, it's your turn. That's the very same state, so your chance is p again!

Two tails in a row: one half times one half, one fourth.

So p equals one half, plus one fourth of p.

Take one fourth of p from both sides. Three fourths of p is one half, so p is two thirds!

Why can we trust this? The branches cover everything that can happen, and they never overlap.

And a coin has no memory. After two tails, your chances are just what they were at the start.

Could it go on forever? Two tails: one fourth. Four tails: one sixteenth. That chance shrinks to zero.

In today's walks, an end is never more than four steps away. So you keep getting new chances to finish.

Missing every one, forever, has chance zero. And the averages stay finite, so it's safe to solve for them.

## Example 1: win or lose a token

Example one. Zoe has one token. Each round, she wins one more with chance two thirds, or loses one.

She plays until she has three tokens, or zero. What's the chance she reaches three?

The signal: until. The states are one token and two tokens. Three and zero are the ends.

Call her chance x with one token, and y with two. At three it's one, and at zero it's zero.

No twins here. From one token, she goes up to two, or she's out. So x is two thirds of y.

From two, she goes up to three and wins, or drops back to one.

So y is two thirds, plus one third of x.

Swap in two thirds of y for x. Now y is two thirds, plus two ninths of y.

So seven ninths of y is two thirds, or six ninths. That makes y six sevenths.

And x is two thirds of that: four sevenths!

## Example 2: the pyramid

Example two is contest-style. A bug sits at a base corner of a square pyramid.

Each minute, it picks an edge at its corner at random, and walks along it to the next corner.

What's the chance it reaches the opposite base corner before it reaches the top?

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: random moves, until it hits an end. The far corner, C, is worth one. The top is worth zero.

The bug starts at A. The corners B and D are mirror twins, so they share one letter, y.

From A, one edge goes to the top, worth zero. Two edges go to twins. So x is two thirds of y.

From a twin, one edge reaches C, one goes to the top, and one goes back to A.

So y is one third, plus one third of x.

Swap that in for y. Now x is two ninths, plus two ninths of x.

So seven ninths of x is two ninths, and x is two sevenths. The answer is C!

One eighth uses only one twin: if x were one third of y. But two edges lead to twins.

Two ninths is one trip through a twin. It forgets the bug can come back to A and try again.

Three sevenths is y, the chance from B. And one half thinks two ends must mean fifty-fifty.

## Example 3: the wandering bug

Example three is a challenge. Nine dots make a three-by-three grid, joined by lines.

A bug starts in one corner. Each minute, it picks a line at its dot at random, and walks to the next dot.

What's the expected number of minutes until it first reaches the opposite corner?

Expected means the average, over many, many tries.

Pause the video and try it.

*(Pause and try it: 5 s countdown)*

The signal: until, and an average. Besides the goal, there are eight dots. Do we need eight letters?

Merge twins! Sort the dots by how many steps they are from the goal: four, three, two, or one.

Three dots are two steps away: the center, and two corners. From each, half the lines lead closer, and half lead back.

So all three are twins. The other two pairs are mirror twins.

Now there are four letters. Call the average minutes left w, x, y and z. At the goal, it's zero.

Every move costs one minute. From the start, both lines lead to an x. So w is one plus x.

From x, there are three lines. One goes back to w, and two go on to y.

So x is one, plus one third of w, plus two thirds of y.

From y, it's half and half. So y is one, plus half of x, plus half of z.

From z, one line reaches the goal, and two go back to y. So z is one, plus two thirds of y.

Now solve. Swap one plus x in for w, and the x equation shrinks to x equals y plus two.

Double the y equation: two y is two, plus x, plus z. Swap both in: five, plus five thirds of y.

Two is six thirds, so one third of y is five, and y is fifteen.

Then x is seventeen, and w is eighteen. The answer is D: eighteen minutes!

Four is the shortest walk, with no steps back. Seventeen is x: it forgets the very first minute.

Sixteen treats x and z as half and half, like y. But from z, two lines of three lead back.

And thirty swaps the thirds at x: only one line there leads back, not two.

## Common traps

Three traps. Trap one: the plus one. Average steps need it, because each move costs a step. Chances don't.

Trap two: mixing up the ends. For a chance, the goal is worth one. For steps left, it's worth zero.

Trap three: merging states that aren't twins. Say the pyramid bug wants B, not C.

Now B is an end and D isn't, so they can't share a letter. This time, A and C are the twins!

Also, learn when NOT to use it. If the question is how many ways, you're counting: use recursion.

If the number of moves is fixed, like exactly three, nothing runs on. Just follow the moves.

## Pro tips

Two quick tips. For a chance, check that all the ends add up to one.

In the pyramid, the bug reaches the top first with chance five sevenths. Add two sevenths, and it's one!

To find the states, ask: what do I need to remember? For two heads in a row, just the last flip.

## Last video's challenge

Before we wrap up: last video's challenge!

Name the teams first. Eighty-four ways to pick team one, then twenty for team two. The last three kids are team three.

Eighty-four times twenty is one thousand six hundred eighty. But three teams can wear the three names in six ways.

So every split was counted exactly six times. One thousand six hundred eighty over six is two hundred eighty. The answer is B!

## Your challenge

Now here's your challenge!

A robot starts on the ground. Each minute, with chance one half, it climbs one stair. If not, it's back on the ground. On average, how many minutes until it reaches the third stair?

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up. The signals: until, random moves between a few situations, and a chance or an average.

The steps: list the states, merge the twins, take one step from each, and solve.

A game with no last turn? You only need the first one. Happy solving, and see you soon!
