# Add or Double From (1,1): How Many Dots? | AMC 10-Style Level 5

## The question

Ignatius's point only adds and doubles. How many grid dots can it reach? Pick a number!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a point starts at one, one.

The first kind of move adds: x, y goes to x plus y, y, or to x, x plus y.

The other kind doubles: x, y becomes two x, y, or x, two y.

Counting the start, how many points with both numbers from one to ten can it reach?

Choice A: sixty-three. B: eighty-two. C: eighty-six.

Choice D: ninety-one. E: one hundred.

That's a ten by ten grid of dots, one hundred in all. Which ones can the point land on?

Notice: numbers never shrink. Once a number passes ten, it never comes back.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: what never changes

Welcome back! From one, one we can reach two, one, then two, three, then four, three.

But can we ever reach three, three? Let's watch the greatest common factor, the GCF.

Adding keeps the GCF: x, y and x plus y, y share exactly the same common factors.

Doubling one number either keeps the GCF or doubles it.

We start at GCF one, so the GCF is always a power of two: one, two, four, eight, and so on.

Three, three has GCF three, so it's out of reach. So is five, ten.

Can we reach every dot with GCF one? Let's undo the moves on three, seven.

Subtract smaller from bigger: three, four, then three, one, then two, one, and one, one.

Read backwards, every step is an adding move. Any GCF one pair shrinks to one, one this way.

For GCF two, like four, six: reach two, three, then double each number.

For GCF four or eight, just double more times.

Now let's count the GCF one pairs, grouped by the bigger number.

Two has one partner. Three has two, four has two, five has four, and six has two.

Seven has six, eight has four, nine has six, and ten has four. That's thirty-one.

Each pair can flip, so sixty-two. Plus one, one: sixty-three pairs with GCF one.

Now GCF two: halve both numbers, and you get a GCF one pair up to five.

Groups two to five gave nine. Nine times two, plus one: nineteen.

GCF four: four, four; four, eight; and eight, four. GCF eight: just eight, eight.

Sixty-three plus nineteen plus three plus one gives…

Eighty-six! That's choice C.

## Solution 2: count the blocked dots

Faster way: count the blocked dots, where both numbers share a factor of three, five or seven.

Both multiples of three: three times three, nine dots. Both multiples of five: four dots.

Both sevens: one dot. No dot counts twice, since fifteen is past ten. That's fourteen blocked.

One hundred minus fourteen: eighty-six again! Pick this way when the blocked dots are few.

## Common traps

Choice A, sixty-three, counts only the GCF one pairs. But doubling reaches two, two.

Choice B, eighty-two: that's what you'd get if you stopped at GCF two. Keep doubling!

Choice D, ninety-one: that's what you'd get if you only blocked multiples of three.

But five, five and seven, seven are out of reach too.

Choice E, one hundred, counts every dot. But three, three is never reached.

## Your turn: a variant

Your turn! Same start and same adding moves, but now the other moves triple a number.

Counting the start, how many points with both numbers from one to ten can it reach?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now the GCF is always a power of three: one, three or nine.

GCF one: the same sixty-three. GCF three: divide by three, and count up to three: seven pairs.

For GCF nine, there is only the dot nine, nine. So sixty-three plus seven plus one gives…

Seventy-one!

## Recap

When moves repeat, find what they can't change. Here, the GCF showed us every blocked dot.

Next time a puzzle lets you add and double, check the GCF first. See you soon!
