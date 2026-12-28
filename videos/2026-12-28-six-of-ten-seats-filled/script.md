# 10 Chairs, 6 Filled, 1 Rule. How Many? | AMC 10 Counting

## The question

Fill six of ten chairs, so every empty chair has a filled neighbor.

Do more ways follow that rule, or break it? Guess now!

Here's the AMC 10-style question. Ten chairs stand in a row.

In how many ways can six of the chairs be chosen to be filled,

so that every empty chair is next to at least one filled chair?

Choice A: thirty-five. Choice B: forty-five. Choice C: one hundred twenty.

Choice D: one hundred sixty-one. Choice E: two hundred ten.

Hi, I'm Vantee.

Six chairs get filled. The other four chairs stay empty.

Each empty chair needs a filled chair right beside it, on its left or its right.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: blocks of empty chairs

Welcome back! Let's group the empty chairs into blocks.

The six filled chairs split the row into seven blocks: two at the ends and five in between.

A block in between can hold two empty chairs. Each one touches the filled chair on its side.

Three won't work: the middle empty chair has no filled chair beside it.

An end block can hold only one. A second one at the very end would touch no filled chair.

A block can also hold zero, like when two filled chairs sit side by side.

Once we know the size of every block, the whole row is set. So let's count block sizes.

Let's make cases by how many end chairs are empty.

Case one: both end chairs are filled. The five inside blocks hold all four empty chairs.

Two blocks could hold two each: pick two of the five blocks, ten ways.

Or one block holds two, and two other blocks hold one each.

Five ways to pick the block of two, six ways to pick the other two. Five times six is thirty.

Or four blocks hold one each: five ways. Ten plus thirty plus five is forty-five.

Case two: one end chair is empty, the left end or the right end. That's two ways.

Now the inside blocks hold three empty chairs. No block can hold all three.

Three blocks hold one each: pick three of five, ten ways.

Or one block holds two and another holds one: five times four, twenty ways. That's thirty.

That's thirty ways for each end, so thirty times two is sixty.

Case three: both end chairs are empty. The inside blocks hold the last two.

One block holds both: five ways. Or two blocks hold one each: ten ways. That's fifteen.

Forty-five plus sixty plus fifteen is one hundred twenty! Choice C.

## Solution 2: count all, take away

Here's a second way. Count every way first, then take away the ways that break the rule.

With no rule, pick any four chairs to stay empty. Ten choose four is two hundred ten.

The rule can break at an end. Say the first two chairs are both empty.

The other two empty chairs can be any two of the eight chairs left: twenty-eight ways.

The right end gives twenty-eight more. That makes fifty-six.

But one row breaks the rule at BOTH ends. We counted it twice, so take one off: fifty-five.

The rule can also break inside, when one of the five inside blocks gets three or more.

Put three there. The fourth can join any of the seven blocks. Five times seven is thirty-five.

An end can't break too: that would take five empty chairs. Fifty-five plus thirty-five is ninety.

Two hundred ten minus ninety is one hundred twenty again! More ways follow the rule.

When would you pick this? When a rule can break in only a few ways.

## Common traps

Choice A, thirty-five, is what you'd get if two empty chairs could never sit side by side.

Choice B, forty-five, counts only case one, where both end chairs are filled.

Choice D, one hundred sixty-one, lets an end block hold two. Its outer chair touches no filled chair.

Choice E, two hundred ten, counts every way to pick six chairs and skips the rule.

## Your turn: eight chairs

Your turn! Eight chairs stand in a row. Choose five of them to be filled.

Every empty chair must be next to a filled chair. How many ways?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Eight chairs: the answer

Three chairs stay empty. With no rule, eight choose three is fifty-six ways.

Say the first two chairs are empty. The third empty chair can go in six places.

The right end gives six more: twelve. Breaking both ends would take four empty chairs.

All three could also share one of the four inside blocks. That's four more bad ways.

Twelve plus four is sixteen. Fifty-six minus sixteen is forty!

## Recap

The big idea: turn the seating rule into limits on the blocks of empty chairs.

Then count the block sizes by cases, or count every way and take away the bad ones.

You have got this!
