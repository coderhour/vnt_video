# Will Three Random Corners Trap the Center? | AMC 10-Style Level 4

## The question

Three random corners. Will the triangle hold the center, or miss it? Guess now!

Hi, I'm Vantee.

Three of a regular fourteen-gon's vertices are chosen at random, every choice equally likely.

What is the probability that the center is strictly inside the triangle?

Is it five over twenty-six, three over thirteen, or one over four?

Or is it five over thirteen, or eleven over twenty-six?

This one holds the center inside. That's a hit.

This one misses the center completely.

This one has the center right on a side. Strictly inside means that's a miss too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the misses

Welcome back! Counting the hits directly is tricky. So let's count the misses, and subtract.

Look at one side of the triangle. It cuts off an arc with no chosen vertices on it.

If that empty arc is less than half the circle, the center stays on the inside of that side.

If an empty arc is MORE than half the circle, that side cuts the center off.

And if it is exactly half, the side is a diameter. The center sits right on it. Also a miss!

So a choice misses exactly when all three vertices fit in half of the circle, ends included.

Going around takes fourteen steps, so a half is seven: a first vertex and the next seven.

Let's count the misses. Go clockwise. The first vertex comes right after the big empty arc.

The other two come from the next seven. Seven times six, over two, is twenty-one ways.

The first vertex can be any of the fourteen vertices.

So fourteen times twenty-one gives two hundred ninety-four misses.

Could one miss get counted twice? No! It has only one empty arc of half or more.

Two of those would use all fourteen steps, and leave nothing for the third arc.

All the choices: fourteen times thirteen times twelve, over six, is three hundred sixty-four.

So the hits are three hundred sixty-four minus two hundred ninety-four: seventy.

Seventy over three hundred sixty-four. Divide both by fourteen, and the probability is…

Five over twenty-six. Choice A!

## Solution 2: fix one vertex

Here's another way. Every vertex looks the same, so fix one chosen vertex at the top.

Now choose two of the other thirteen. Thirteen times twelve, over two, is seventy-eight pairs.

Walk around clockwise and write down the three gaps. They always add up to fourteen steps.

For a hit, every gap must be less than seven. So each gap is at most six steps.

First gap one? The other two add to thirteen, but six plus six is only twelve. No way!

First gap two: the others add to twelve. Only six and six works. That's one way.

First gap three: the others add to eleven. Five and six, or six and five. That's two ways.

First gap four gives three ways, five gives four ways, and six gives five ways.

One plus two plus three plus four plus five is fifteen hits.

Fifteen over seventy-eight. Divide both by three: five over twenty-six. Same answer!

When would you pick each? Counting misses is fastest. The gap list shows you the hits.

## Common traps

Choice E, eleven over twenty-six, keeps the triangles with the center right on a side.

Seven diameters, times twelve vertices for the third corner, makes eighty-four of those.

Seventy plus eighty-four is one hundred fifty-four. But strictly inside leaves them out.

Choice B, three over thirteen, is those eighty-four triangles alone. They're all misses!

Choice D, five over thirteen, is what you'd get if you counted each hit in two orders.

That's thirty over seventy-eight. But we counted the seventy-eight pairs in only one order.

Choice C, one over four, is the chance for three random points anywhere on the circle.

With only fourteen spots, the center can land right on a side, so the chance is smaller.

## Your turn: ten vertices

Ready for a challenge? This time, take a regular ten-sided polygon.

Choose three vertices at random. How likely is it that the center is strictly inside?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Ten vertices: the answer

Ten times nine times eight, over six for the orders, is one hundred twenty triangles.

Half the circle is five steps. So a half holds the first vertex and the next five.

The other two vertices come from those five. Five choose two is ten ways.

Ten first vertices times ten ways gives one hundred misses.

That leaves twenty hits. Twenty over one hundred twenty is…

One over six! If you found it, amazing work!

## Recap

Here's the big idea: when the hits are hard to count, count the misses, and subtract.

Here, a miss has all its vertices in one half, so count each miss by its first vertex.

See you at the next one!
