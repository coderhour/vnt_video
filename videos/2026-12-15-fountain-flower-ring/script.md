# Eight Flower Beds Around a Fountain | AMC 10-Style Level 5

## The question

Sabina's fountain gets a ring of eight flower beds, and every kind must bloom.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: eight flower beds form a ring around a fountain.

Each bed gets one of four kinds of flowers, and neighboring beds must have different kinds.

All four kinds must be used. In how many ways can this be done?

Is it five thousand five hundred thirty-two, five thousand five hundred forty-four, six thousand five hundred sixty-one, six thousand five hundred sixty-four, or eight thousand seven hundred forty-eight?

Number the beds one to eight. Touching beds must differ, and in a ring, bed eight touches bed one too.

And no kind may be left out: each of the four kinds shows up at least once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: take away, add back

Welcome back! First, set aside the all four kinds rule. Just count rings where neighbors differ.

Here's the ring rule for eight beds and k kinds: k minus one to the eighth, plus k minus one.

It holds for any even ring. It comes from counting rows, then fixing the ends. Remember it!

Test it with two kinds: the beds must take turns around the ring, so there are just two rings.

The rule agrees: one to the eighth, plus one, makes two!

With four kinds, that's three to the eighth, plus three.

Six thousand five hundred sixty-one plus three makes six thousand five hundred sixty-four rings.

But some of those rings leave a kind out. Let's take away the rings that skip a chosen kind.

With three kinds, the rule gives two to the eighth, plus two. That's two hundred fifty-eight rings.

There are four ways to choose the kind to skip. Take away four times two hundred fifty-eight, one thousand thirty-two.

Careful! Look at a ring with only roses and tulips. It misses two kinds.

So it was taken away twice, once for each missing kind. We must add it back once.

Two kinds make two rings, and there are six pairs of kinds. Add back six times two, twelve.

Rings with just one kind would need fixing too, but every neighbor would match. There are none.

So six thousand five hundred sixty-four, minus one thousand thirty-two, plus twelve, gives…

Five thousand five hundred forty-four! That's choice B.

## Solution 2: count each group

Here's another way. Sort all six thousand five hundred sixty-four rings by how many kinds they use: two, three, or four.

We want the four kinds group, so count the others. Rings with two kinds: six pairs, two each, twelve.

Now pick three kinds, say roses, tulips and sunflowers. The rule gives two hundred fifty-eight rings.

But six of them use just two of those kinds: three pairs, two rings each.

Two hundred fifty-eight minus six leaves two hundred fifty-two rings with exactly those three kinds.

Four ways to pick the three kinds: four times two hundred fifty-two, one thousand eight.

Six thousand five hundred sixty-four, minus one thousand eight, minus twelve, is…

Five thousand five hundred forty-four again!

When would you pick this one? When you'd like to see each group, with no adding back.

## Common traps

Now the traps. Choice D, six thousand five hundred sixty-four, forgets that all four kinds must be used.

Choice A, five thousand five hundred thirty-two, stops after taking away. The rings with two kinds never come back.

Choice C, six thousand five hundred sixty-one, is just three to the eighth. It drops the plus three from the ring rule.

Choice E, eight thousand seven hundred forty-eight, is four times three to the seventh.

That counts a row of beds, where bed eight may match bed one. A ring doesn't allow that.

## Your turn

Your turn! Now the ring has six beds, still with four kinds of flowers.

Neighbors must differ, and all four kinds must be used. How many ways?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Four kinds: three to the sixth, plus three, makes seven hundred thirty-two rings.

Three kinds: two to the sixth, plus two, makes sixty-six. Four ways to drop a kind: take away two hundred sixty-four.

Add back six pairs times two rings, twelve. So seven hundred thirty-two, minus two hundred sixty-four, plus twelve, is…

Four hundred eighty!

## Recap

To use every kind: count freely, take away rings missing a kind, add back the ones taken twice.

Draw your own flower ring at home and try it with three kinds. Enjoy the garden!
