# Ant on a Cube, No U-Turns

## The question

The tempting answer is twenty-four. It's wrong!

The ant has one more sneaky kind of walk.

Hi, I'm Vantee.

An ant starts at corner A of a cube. Each move, it walks along one edge to a neighboring corner.

It never goes straight back along the edge it just used.

In how many different ways can the ant make exactly six moves and end at A?

Let's call corner A home. A way is the list of corners the ant visits, in order.

So walking a loop in the other direction counts as a different way.

Visiting a corner twice is fine. Turning straight back is not.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: First and last edges

Home has three edges. The ant leaves along one, and comes back along one.

So let's sort the walks by those two edges. Are they different, or the same?

Case one: different edges. Three ways to leave, then two ways to come back. That's six pairs.

Let's study one pair. Leave through B, and come back through D.

That uses the first and last moves. So the ant has four moves to get from B to D.

What if it starts with C? Going to D next is too early, with two moves still to fill.

To leave D and be back two moves later, the ant would have to turn straight around.

So from C it goes to G, then H, then D. That's one way.

What if it starts with F? Through E, it can't go home early, so it takes H, then D. One way.

Through G, it can finish past H or past C. Two more. One plus one plus two is four ways.

The cube looks the same for every pair. So six pairs times four ways is twenty-four.

There's the tempting answer! But case two is still waiting.

Case two: leave and come back along the SAME edge. Can that work?

Yes, if the ant turns around without going straight back. It has four moves from B back to B.

Say it goes to C. If D is next, the only ways back to B are through C or through home.

Through C is straight back. Through home, the last move is straight back. Both break the rule.

So after C it goes to G, then F, then B. It walked around a square!

Then it heads home. The whole walk looks like a lollipop: a stick with a square on top.

Two directions around the square, and three edges for the stick. That's six lollipop walks.

Every walk is in exactly one case. Twenty-four plus six is thirty. The answer is D!

## Solution 2: Meet in the middle

Here's another way. Cut the walk in half: three moves out, then three moves home.

Read the second half backwards, and it's three moves out from home too.

So let's count three-move walks. Three choices, then two, then two. That's twelve.

After two moves, the ant is always across a face from home.

One edge onward goes to the far corner, G. The other goes to a corner next to home.

So six walks end at G, and two end at each of the three corners next to home.

Now join two halves that end at the same corner. The no turning back rule works there too!

So the two halves must reach that corner along different edges.

At G, there are six first halves. Two of the six use the same last edge, so four can join it.

Six times four is twenty-four.

Next to home, only two halves meet, along different edges. Either one can go first: two ways.

Three corners like that give six. Twenty-four plus six is thirty again!

Careful: these are new groups. All six lollipops have G in the middle, so they're in this twenty-four.

Use shapes when you want to see every walk. Use halves when both halves are short to list.

## Common traps

Choice C: twenty-four counts the loops, but forgets the lollipops.

Choice A: twelve counts each loop only once. The ant can walk it in two directions.

Choice B: eighteen is twelve loops plus six lollipops. The loops still need both directions.

Choice E: thirty-six is what you'd get from six times six at G. That lets the ant turn straight back.

## Your turn: a triangle prism

Your turn! Here are two triangles, joined by three upright edges.

An ant starts at corner P. Again, it never goes straight back along the edge it just used.

In how many ways can it make exactly five moves and end at P?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Different edges first. Out through Q and home through R: up, across, and down. One loop.

Out through Q and home through S: two loops. Out through R and home through S: two more.

That's five loops. Two directions each makes ten.

Now the lollipops. Go up to S, around the top triangle, and back down. Two directions.

A stick to Q or R fails. Its triangle goes through P, so the ant would turn straight back.

Ten plus two is twelve ways!

## Recap

Can't turn straight back? Count the loops in both directions, then look for lollipops.

Now go try the variant again without me!
