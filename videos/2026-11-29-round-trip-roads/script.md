# Round Trip, No Road Twice | AMC 8-Style Level 5

## The question

Zoe's round trip can't reuse a single road. How many journeys can she plan?

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Zoe travels from town A to town C, then back to town A.

On each trip she visits no town twice, and she never uses the same road twice in the whole journey.

How many different journeys are possible? Eighteen, twenty-four, thirty-six, forty-two, or forty-nine?

Let's read the map. Three roads join A and B, two join B and C, and one goes straight from A to C.

No town twice means each trip goes straight across, or passes through town B once.

And no road twice covers the whole journey: a road used going there is closed for the ride home.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into cases

Welcome back! First, count the ways to get from A to C on a single trip.

Straight across: just one road. Through B: three roads to B, then two roads to C. Three times two is six.

So one trip has one plus six, seven ways. The trip home has the same seven.

Now split the journey into cases. Each trip is straight, or through B. That makes four cases.

Case one: straight there and straight back. There's only one straight road, so it repeats. Zero journeys.

Case two: straight there, through B on the way home. No B road is used yet, so all six ways work.

Case three: through B there, straight home. Six ways there, and the straight road is still free. Six again.

Case four, the tricky one: through B both ways. Say she takes the top road to B, then the top one to C.

Coming home, that road to C is used, so only one road between B and C is left.

The road she took from A is used too, so two roads are left between B and A.

One times two is two ways home for each way there. Six ways there, times two, is twelve.

Add the cases: zero plus six plus six plus twelve. The number of journeys is…

Twenty-four!

## Solution 2: count the loops

Here's another way: every journey is one loop that starts and ends at town A.

Some loops are triangles: a road from A to B, a road from B to C, and the straight road.

Three times two is six triangles. Zoe can ride each one in two directions, so that's twelve.

The other loops go through B both ways, on different roads each time.

Roads between A and B, in order: three times two, six. Roads between B and C: two times one, two.

Six times two is twelve. Twelve plus twelve is twenty-four again!

When would you pick this one? When a trip there and back can't reuse roads: think of one loop.

## Common traps

Forty-nine is what you'd get if you ignore the road rule: seven ways there times seven ways back.

But those forty-nine include journeys that reuse a road, like straight there and straight back.

Forty-two is what you'd get if you only rule out coming home the exact same way: seven there, six back.

But sharing even one road breaks the rule, like the top road to B used both ways.

Thirty-six is what you'd get if you count only trips through B and let roads repeat: six times six.

That forgets the straight road, and it counts rides home on roads already used.

Eighteen is what you'd get if you count case four and only one mixed case: twelve plus six.

Going straight first, or through B first: those are different journeys. Both count!

## Your turn: more roads

Your turn! Now two roads join A and B, three roads join B and C, and two straight roads join A and C.

Same rules: no town twice on each trip, and no road twice in the journey. How many journeys?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## More roads: the answer

One trip straight across: two ways. Through B: two times three, six ways.

Straight both ways works now: one road there, the other one back. Two times one is two.

Straight one way and through B the other: two times six, plus six times two. Twelve plus twelve.

Through B both ways: six ways there, then two roads left from C to B, and one from B to A. Six times two, twelve.

Add the cases: two plus twelve plus twelve plus twelve. That's…

Thirty-eight journeys!

## Recap

The big idea: split the round trip into cases by which roads each trip uses.

Count each case, crossing off the roads already used, then add the cases up.

Next time you plan a trip, try a new road home. Safe travels!
