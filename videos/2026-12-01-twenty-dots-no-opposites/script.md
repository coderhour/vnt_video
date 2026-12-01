# 20-Gon: No Neighbors, No Opposites | AMC 10 Counting

## The question

The tempting answer is one thousand four hundred eighty-five.

It's wrong, and here's the trap.

Here's the question. A regular polygon has twenty vertices, evenly spaced around a circle.

How many ways can we choose four of them, so no two chosen vertices are next to each other,

and no two are opposite, joined by a line through the center?

Choice A: one thousand four hundred eighty-five. Choice B: one thousand five hundred twenty.

Choice C: one thousand five hundred fifty-five. Choice D: two thousand two hundred seventy-five.

Choice E: two thousand three hundred.

So we pick a group of four dots. Rule one: no two are neighbors.

Rule two: no two sit straight across the circle from each other.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one rule at a time

Welcome back! Let's take one rule at a time. First, only the neighbor rule.

Build a group by choosing its starting dot first. That's twenty choices.

Walk clockwise. The sixteen empty dots fall into four gaps between chosen dots.

Each gap needs at least one empty dot, or two chosen dots would touch.

Line up the sixteen empty dots. Drop three dividers into the fifteen spaces between them.

Fifteen choose three is four hundred fifty-five ways.

But every group got counted four times, once with each of its dots as the start.

So twenty times four hundred fifty-five, over four, gives two thousand two hundred seventy-five.

Now rule two. Which of these groups break it? The ones holding both ends of a diameter.

Say we hold the top and bottom dots. Their four neighbors are now off limits.

That leaves two arcs, with seven dots each. We need two more dots, not neighbors.

Both in one arc: twenty-one pairs, minus six neighbor pairs, is fifteen. Two arcs make thirty.

One in each of the two arcs: seven times seven, which is forty-nine.

That's seventy-nine groups for this diameter. Ten diameters give seven hundred ninety.

Careful! Some groups hold TWO diameters, so they got counted twice.

Pick two of the ten diameters: ten choose two is forty-five pairs.

Diameters side by side have neighboring ends, so drop those ten pairs. Thirty-five are left.

So seven hundred ninety minus thirty-five: seven hundred fifty-five broken groups.

Take those from two thousand two hundred seventy-five: one thousand five hundred twenty. Choice B!

## Solution 2: ten spokes

Here's a clever second way. Join each dot to the dot straight across. That makes ten spokes.

Rule two: each spoke gives at most one dot. So pick four different spokes, then one end of each.

For two side-by-side spokes, each end touches exactly one end of the next spoke.

So once you pick one end, the next spoke's end is forced: the far one. A zigzag!

So each run of side-by-side spokes has just two choices for its ends.

Four separate spokes: twenty-five picks by the gap trick. Times sixteen end choices: four hundred.

One pair and two singles. Place the pair: ten ways.

The six spokes left make a row. Two singles that don't touch: fifteen minus five, ten. So one hundred picks. Times eight: eight hundred.

Two runs. Three and one: ten times five. Two and two: ten times five, over two.

That's seventy-five picks. Times four: three hundred.

All four in a row: ten picks. Times two: twenty.

Those picks add to two hundred ten, every way to choose four spokes. Good check!

Add them up: four hundred, eight hundred, three hundred, twenty. One thousand five hundred twenty!

It matches! Use this way when a rule pairs things up: pick the pairs, then the ends.

## Common traps

Choice A is two thousand two hundred seventy-five minus seven hundred ninety.

That gives one thousand four hundred eighty-five, but it removes each double group twice.

Choice C, one thousand five hundred fifty-five, removes only groups with exactly one diameter.

There are seven hundred twenty: seven hundred ninety minus seventy. Those double groups stay in.

Choice D, two thousand two hundred seventy-five, forgets rule two completely.

Choice E, two thousand three hundred, beats the one-rule count. Adding a rule can't add groups!

## Your turn: a variant

Your turn! A regular polygon with twelve vertices. Choose four: no neighbors, no opposites.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Gap trick: twelve times seven choose three, over four, is one hundred five.

One diameter leaves two arcs of three. Same arc: two ways in all. One in each: nine.

Eleven per diameter, times six diameters: sixty-six.

Doubles: fifteen pairs of diameters, minus six side by side, leaves nine.

So one hundred five, minus sixty-six, plus nine, is forty-eight!

If you got thirty-nine, you took the doubles out twice.

## Recap

Count with one rule first. Then remove the groups that break the second rule.

A group that breaks it twice still gets removed only once.

Keep exploring, and I'll see you next time!
