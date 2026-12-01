# 18 Chairs: 1 Way. 15 Chairs: How Many? | AMC 10 Counting

## The question

Eighteen chairs, six people, every empty seat covered: exactly ONE way!

Here's the AMC 10-style question. Fifteen chairs stand in a row.

In how many ways can six of the chairs be chosen for people to sit in,

so that every empty chair is next to at least one chosen chair?

Choice A: five. Choice B: thirty-five. Choice C: sixty-five.

Choice D: ninety-five. Choice E: two hundred sixty-six.

Hi, I'm Vantee.

Six chairs get people. The other nine chairs stay empty.

Each empty chair needs a chosen chair right beside it, on its left or its right.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: blocks of empty chairs

Welcome back! Let's group the empty chairs into blocks.

The six chosen chairs split the row into seven blocks: two at the ends and five in between.

A block in between can hold two empty chairs. Each one touches the chosen chair on its side.

Three won't work: the middle empty chair has nobody beside it.

An end block can hold only one. A second one at the very end would touch nobody.

A block can also hold zero, when two chosen chairs sit side by side.

Once we know the size of every block, the whole row is set. So let's count block sizes.

Let's make cases by how many end chairs are empty.

Case one: both end chairs are chosen. The five inside blocks hold all nine empty chairs.

At most, they hold five times two, which is ten. Nine is one short of ten.

So one block holds one instead of two. It can be any of the five blocks. Five ways.

Case two: one end chair is empty, the left end or the right end. That's two ways.

Now the inside blocks hold eight empty chairs. That's two short of ten.

Either one block is empty: five ways. Or two blocks hold one each: pick two of five, ten ways.

That's fifteen ways for each end, so fifteen times two is thirty.

Case three: both end chairs are empty. The inside blocks hold seven, three short of ten.

Three blocks hold one each: pick three of five, ten ways.

Or one block holds zero and another holds one: five times four, twenty ways. That's thirty.

No block can be three short. It only had two to start with.

Five plus thirty plus thirty is sixty-five! Choice C.

## Solution 2: start full, take away

Here's a second way. Remember the eighteen chairs from the start?

Fill every block: one at each end, two in each inside block. That's twelve empty chairs.

Twelve empty plus six chosen is eighteen chairs. Every block is full, so there's just one way.

Our row has fifteen chairs, so we take three empty chairs away from the seven blocks.

Let's use stars and bars: three stars for the removed chairs, six bars to split seven blocks.

That's nine spots. Choose three of them for the stars: eighty-four ways.

But an end block holds just one chair, so it can't lose two.

Two from the left end, then the third chair from any of the seven blocks: seven bad ways.

The right end gives seven more. Seven plus seven is fourteen.

An inside block holds two, so it can't lose all three. That's five more bad ways.

Eighty-four minus fourteen minus five is sixty-five again!

When would you pick this? When each block has a limit: start full, then count what you remove.

## Common traps

Choice A, five, counts only case one, where both end chairs are chosen.

Choice B, thirty-five, forgets case three, where both end chairs are empty.

Choice D, ninety-five, is what you'd get by doubling case three too. Both ends empty is one choice.

Choice E, two hundred sixty-six, lets an end block hold two empty chairs.

But the outer chair of those two has nobody beside it.

## Your turn: ten chairs

Your turn! Ten chairs stand in a row. Choose four of them.

Every empty chair must be next to a chosen chair. How many ways?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Ten chairs: the answer

Four chosen chairs make five blocks: two at the ends and three inside.

Fill every block. That holds one plus three times two plus one, which is eight empty chairs. Twelve chairs in all.

We have ten chairs, so take two empty chairs away from the five blocks.

Two stars and four bars make six spots. Six choose two is fifteen.

An end block can't lose two chairs. That's two bad ways. Fifteen minus two is thirteen!

## Recap

The big idea: turn the seating rule into limits on the blocks of empty chairs.

Then count the block sizes by cases, or start full and count what you take away.

See you at the next one!
