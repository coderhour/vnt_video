# Decagon Into Triangles: It's Not 1430! | AMC 10 Counting

## The question

The tempting answer is one thousand four hundred thirty. It's wrong, and here's why.

Here's an AMC 10-style counting puzzle about a convex ten-sided shape, a decagon.

Diagonals that don't cross cut it into triangles.

Every triangle must have at least one side on the decagon's edge.

In how many ways can this be done?

Is it one hundred sixty, two hundred eighty-eight, three hundred twenty, six hundred forty, or one thousand four hundred thirty?

Hi, I'm Vantee.

Here's one way that works. Every triangle keeps a side on the edge.

This one breaks the rule. The middle triangle touches the edge only at its corners.

The corners are fixed, so a cut and its mirror image count as different ways.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Why it's always a chain

Welcome back! First, how many triangles are there?

A decagon's angles add up to eight times one hundred eighty degrees.

Each triangle holds one hundred eighty degrees, so there are always eight triangles.

The decagon has ten sides, and each side belongs to exactly one triangle.

Every triangle gets at least one side. That uses eight sides, with two left over.

A triangle can't take all three sides. So exactly two triangles get two sides each.

Let's call those two ears. The other six each have one edge side and two diagonals.

Each diagonal joins two triangles. So a middle triangle has two neighbors, and an ear has one.

Two ends, and two neighbors for everyone else. That's one chain, like train cars!

## Solution 1: grow the chain

Let's build the chain from one end, one triangle at a time.

Pick the first ear. Its tip can be any of the ten corners.

The ear's diagonal now needs a triangle on its other side.

The new triangle's third corner must be the next corner along, on the left or on the right.

Anywhere else, and that triangle would have no side on the edge.

Every middle triangle works the same way: turn left, or turn right.

There are six middle triangles, so two to the sixth, sixty-four turn patterns.

The last ear is forced. It just fills the final gap.

Ten times sixty-four is six hundred forty.

But each chain has two ends, and we could have started from either one.

So every chain got counted twice. Six hundred forty over two is three hundred twenty! Choice C.

## Solution 2: pick both ears

Now let's pick both ears first, and skip the dividing.

Two ear tips can't be neighbors. Both ears would need the edge between them.

Say the tips are four apart. That leaves three corners on the short arc, and five on the long arc.

Walk the chain from ear to ear. Each middle triangle adds one new corner.

The first ear already holds one corner from each arc.

So the middle triangles add two corners from the short arc, and four from the long arc.

Which two of the six steps take the short arc? Six choose two is fifteen ways.

Same idea each time: the middle steps take the gap minus two corners from the short arc.

Tips two apart give one way. Tips three apart give six ways.

Tips five apart, straight across, give six choose three, which is twenty ways.

Ten pairs of tips sit two apart, ten sit three apart, and ten sit four apart.

But only five pairs sit five apart, straight across.

Ten plus sixty plus one hundred fifty plus one hundred is three hundred twenty again!

Pick this way when you want a second check, with no double counting.

## Common traps

Choice D, six hundred forty, forgets that each chain was counted from both ends.

Choice E, one thousand four hundred thirty, counts every way to cut the decagon, ignoring the rule.

Choice A, one hundred sixty: what you'd get with five turns, two to the fifth, instead of six.

Choice B, two hundred eighty-eight: what you'd get if the first ear's tip had only nine choices.

## Your turn: an octagon

Your turn! Now cut a convex octagon, with eight sides, into triangles.

Again, every triangle needs a side on the edge. How many ways?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Octagon: the answer

An octagon makes six triangles: two ears and four middle triangles.

Eight choices for the first ear, then two to the fourth, sixteen turn patterns.

Eight times sixteen is one hundred twenty-eight. Each chain is counted twice, so sixty-four!

## Recap

When every triangle needs a side on the edge, the triangles form one chain with two ears.

Pick an end, choose left or right at each step, then divide by two for the two ends.

Happy solving, and see you next time!
