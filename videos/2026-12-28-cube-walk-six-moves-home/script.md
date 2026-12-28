# Six Moves on a Cube, Back at the Start

## The question

A bug takes six moves along the edges of a cube.

Do more than half of its walks end back home? Guess now!

Hi, I'm Vantee.

In this AMC 10-style question, a bug starts at a corner of a cube and walks along the edges.

Each move takes it along one edge to a neighboring corner.

How many different walks of exactly six moves end at the corner where the bug started?

Choice A: ninety-three. B: one hundred thirty-eight. C: one hundred eighty.

Choice D: one hundred eighty-three. Choice E: seven hundred twenty-nine.

A walk is the list of six moves. Back and forth is allowed, but it must finish at home.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: distance groups

Welcome back! Each move has three choices, so six moves give three to the sixth walks.

That's seven hundred twenty-nine. Too many to list! Let's group the corners instead.

Sort the corners by how many edges they are from home.

Three corners are one edge away, three are two away, and one far corner is three away.

From home, all three edges lead to one away.

From one away, one edge goes home, and two go on to two away.

From two away, two edges go back to one away, and one goes to the far corner.

From the far corner, all three edges lead to two away.

Every corner in a group has the same edges. So we only need each group's total.

Let's fill a table. At the start: one walk, at home. After move one: three walks, all one away.

Move two: each has one edge home and two edges out. Three at home, six at two away.

Move three: the three home walks each go out three ways. That's nine.

The six walks at two away each have two edges back. Twelve more, so twenty-one at one away.

Each of those six also has one edge to the far corner. Six at the far corner.

Move four: those twenty-one walks each have one edge home. Twenty-one at home.

Two away gets twenty-one times two, plus six times three. That's sixty.

Move five: twenty-one times three, plus sixty times two. One hundred eighty-three at one away.

And the sixty walks at two away each have one edge to the far corner. Sixty there.

Move six: each of those one hundred eighty-three walks has exactly one edge home.

So one hundred eighty-three walks end at home. The answer is D!

Now our guess. Is that more than half of seven hundred twenty-nine? No, only about one in four.

The other five hundred forty-six end two edges away: one hundred eighty-two at each corner.

## Solution 2: three switches

Here's another way. Think of three light switches: across, up, and in.

Each corner is one setting of the switches. Home is all three off.

Each move flips exactly one switch. Back home means every switch is off again.

So each switch is flipped an even number of times, and the flips add up to six.

Case one: one switch, six times. Three ways, one for each switch.

Case two: one switch four times, another twice. Pick them: three times two, six ways.

Then place the two flips: six times five over two, fifteen. Six times fifteen is ninety.

The third case: every switch twice. Pick two of the six moves for across: fifteen ways.

Next, pick two of the other four moves for up: six ways. Fifteen times six is ninety.

Three plus ninety plus ninety is one hundred eighty-three. It matches!

When would you pick this one? When getting home means every flip must cancel out.

## Common traps

Now the traps. Seven hundred twenty-nine counts every walk, wherever it ends.

One hundred eighty is ninety plus ninety. It forgets the three walks that flip only one switch.

Ninety-three is what you'd get if you left out case two: just three plus ninety.

One hundred thirty-eight is what you'd get if case two had only three choices of switches.

But across four times, up twice is not the same as up four times, across twice. So it's six.

## Your turn: four lamps

Your turn! Four lamps in a row, all off. Each move flips the switch of one lamp.

How many different lists of exactly four moves leave every lamp off at the end?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Let's check. Each lamp must be flipped an even number of times, and the flips add up to four.

Case one: one lamp, four times. Four ways, one for each lamp.

Case two: two lamps, twice each. Both do the same job, so four times three over two, six pairs.

Pick two of the four moves for one lamp: six ways. Six times six is thirty-six.

Four plus thirty-six is forty. Forty different lists!

The big idea: back home means every switch was flipped an even number of times.

You have got this!
