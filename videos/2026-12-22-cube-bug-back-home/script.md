# A Bug's Six Minutes on a Cube

## The question

A bug crawls on a cube for six minutes.

Do more routes end home, or two edges away? Guess now!

Hi, I'm Vantee.

In this AMC 10-style question, a bug starts at one corner of a cube.

Each minute, it crawls along one edge to a neighboring corner. It may go back the way it came.

How many different six-minute routes end at the starting corner?

Choice A: twenty-four. B: eighty-four. C: one hundred eighty-three.

Choice D: two hundred forty-three. Choice E: five hundred forty-six.

A route is the list of six moves. Back and forth is allowed, but it must finish at home.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: distance groups

Welcome back! Each minute has three choices, so six minutes give three to the sixth routes.

That's seven hundred twenty-nine. Too many to list! Let's group the corners instead.

Sort the corners by how many edges they are from home.

Three corners are one edge away, three are two away, and one far corner is three away.

From home, all three edges lead to one away.

From one away, one edge goes home, and two go on to two away.

From two away, two edges go back to one away, and one goes to the far corner.

From the far corner, all three edges lead to two away.

Every corner in a group has the same edges. So we only need each group's total.

Let's fill a table. Minute zero: one route at home. Minute one: three routes, all one away.

Minute two: each has one edge home and two edges out. Three at home, six at two away.

Minute three: the three home routes each go out three ways. That's nine.

The six routes at two away each have two edges back. Twelve more, so twenty-one at one away.

Each of those six also has one edge to the far corner. Six at the far corner.

Minute four: the twenty-one come home, one edge each. Twenty-one at home.

Two away gets twenty-one times two, plus six times three. That's sixty.

Minute five: twenty-one times three, plus sixty times two. One hundred eighty-three at one away.

And the sixty routes at two away each have one edge to the far corner. Sixty there.

Minute six: each of those one hundred eighty-three routes has exactly one edge home.

So one hundred eighty-three routes end at home. The answer is C!

Check: the two totals add to seven hundred twenty-nine. Every route is counted.

Now our hook. Routes ending two edges away win: five hundred forty-six to one hundred eighty-three.

But that's three corners. Each one gets one hundred eighty-two. Home beats each one by just one!

## Solution 2: three switches

Here's another way. Think of three light switches: across, up, and in.

Each corner is one setting of the switches. Home is all three off.

Each minute flips exactly one switch. Back home means every switch is off again.

So each switch is flipped an even number of times, and the flips add up to six.

Case one: one switch, six times. Three ways, one for each switch.

Case two: one switch four times, another twice. Pick them: three times two, six ways.

Then two minutes for the pair: six times five over two, fifteen. Six times fifteen is ninety.

The third case: every switch twice. Pick two of the six minutes for across: fifteen ways.

Next, pick two of the last four minutes to flip up: six ways. Fifteen times six is ninety.

Three plus ninety plus ninety is one hundred eighty-three. It matches!

When would you pick this one? When getting home means every flip must cancel out.

## Common traps

Now the traps. Two hundred forty-three is three to the fifth. It treats the last move as forced.

But after five minutes, sixty routes sit at the far corner, with no edge home.

Take those away: two hundred forty-three minus sixty is one hundred eighty-three.

Five hundred forty-six counts the routes ending two edges away. Right table, wrong column.

Eighty-four is what you'd get if you skipped every route that visits home before minute six.

Twenty-four is what you'd get if you counted only routes that never repeat a corner.

## Your turn: a pyramid bug

Your turn! A bug crawls on a triangle pyramid: four corners, each joined to the other three.

How many five-minute routes end back at its starting corner?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Let's check. Just two groups now: home, and away.

From home, three edges lead away. From an away corner, one edge goes home and two stay away.

So home's new total is the old away total. Away gets three times home, plus two times away.

The pairs: one and zero, zero and three, three and six, six and twenty-one, twenty-one and sixty.

Minute five: the sixty away routes each have one edge home. Sixty routes!

The big idea: group the corners that look alike, then count routes one minute at a time.

You have got this!
