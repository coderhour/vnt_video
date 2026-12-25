# Dodge the Diagonal: How Many Ways? | AMC 10 Grid Paths

## The question

Some grid paths dodge this line. The rest bump into it.

Which group is bigger, and by how much? Guess now!

Here's the AMC 10-style version. A path goes from zero, zero to six, six.

Each step moves one unit right or one unit up.

How many such paths touch the line y equals x only at their two endpoints?

Is it forty-two, eighty-four, one hundred thirty-two, two hundred sixty-four, or nine hundred twenty-four?

Hi, I'm Vantee.

This path counts. It leaves the line at the start, and only comes back at the finish.

This one doesn't. It bumps the line at three, three. That's a touch, even without crossing.

Our job: count the paths with no touches in between.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One side, then double

Welcome back! Say the first step goes right. Now the path is below the line.

Can it get above? Each step moves just one unit, so it would have to land on the line first.

That's not allowed. So this path is stuck below the line until the finish.

Now flip it over the line, like a mirror. You get a path that stays above.

So let's count the paths that stay below, then double.

Let's make a counting table. On each dot, we write how many good paths reach it.

A path arrives from the left or from below. So we add those two numbers.

Dots on the line are off limits, and so are the dots above it. They count as zero.

The first step lands on one, zero. From there, the bottom row is all ones.

Next row up: the first dot gets the one below it. Then one plus one is two, then three, four, and five.

Next row: copy the two. Two plus three is five. Five plus four is nine, and nine plus five is fourteen.

Next row: copy the five. Five plus nine is fourteen, and fourteen plus fourteen is twenty-eight.

Next row: copy the fourteen. Then fourteen plus twenty-eight is forty-two.

Last, the dot at six, five. It copies the forty-two.

From there, one step up reaches the finish. So forty-two paths stay below the line.

The mirror gives forty-two more above. Forty-two times two is eighty-four! Choice B.

## Solution 2: The mirror trick

Here's a second way, with no table. Again, we count the below paths first.

The first step must go right, and the last step must go up. Those two are fixed.

So the middle runs from one, zero to six, five. That's ten steps: five right and five up.

Pick which five steps go up: ten choices for the first pick, then nine, eight, seven, and six.

The order of our picks doesn't matter, so divide by five times four times three times two times one.

That's two hundred fifty-two middles. But some of them touch the line.

Take a bad one. Find the very first place it touches the line.

Flip everything before that touch over the line. Now the path starts at zero, one instead.

It works backward, too. Any path from zero, one to six, five starts above the line and ends below.

So it must touch the line. Flip the part before its first touch, and you get a bad middle back.

They pair up perfectly! So count the paths from zero, one to six, five.

That trip also takes ten steps, but this time six go right and four go up.

Ten times nine times eight times seven, over four times three times two times one, is two hundred ten.

Two hundred fifty-two minus two hundred ten is forty-two below. Double it: eighty-four again!

Pick this way when the grid is big, and the table would get long.

## Common traps

Choice A: forty-two counts only the paths below the line. It forgets the ones above.

Choice C: one hundred thirty-two is what you'd get if below paths could also touch the line.

Choice D: two hundred sixty-four doubles that. Both sides are in, but so are paths that touch.

Choice E: nine hundred twenty-four counts every path, with no rule at all.

So what about our guess? Nine hundred twenty-four minus eighty-four is eight hundred forty.

Paths that bump the line win, ten to one!

## Your turn: a new finish

Your turn! Now the path goes from zero, zero to seven, three.

How many paths touch the line y equals x only at the starting point?

Before you double, look at where the finish is.

Pause the video, and find your answer!

*(Pause and try it: 5 s countdown)*

The finish is below the line. If the first step goes up, the path must touch the line to get there.

So every good path starts right and stays below. No doubling this time!

Give our table one more column. The bottom row gets another one. Next, five plus one is six.

Then fourteen plus six is twenty. And twenty-eight plus twenty is forty-eight paths!

## Recap

Once a path leaves the line and can't touch it again, it's stuck on one side.

So count one side. Then ask: can the other side reach the finish, too?

You have got this!
