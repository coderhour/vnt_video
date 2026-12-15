# No Pair Sums to a Multiple of 5: How Many Subsets?

## The question

Over a million subsets. Do more or fewer than five thousand survive?

Here's today's AMC 10-style question.

How many subsets of the numbers one to twenty, empty set included,

have no two different numbers whose sum is divisible by five?

Choice A: four thousand eight hundred four. B: four thousand eight hundred five.

Choice C: four thousand nine hundred sixty. D: five thousand one hundred twenty.

Choice E: fifteen thousand three hundred seventy-six.

Hi, I'm Vantee.

So any two numbers we keep must NOT add up to a multiple of five.

One and four can't both be in, since one plus four is five. But one and six can: that's seven.

And the empty set, with nothing in it, counts as one subset.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Checking a million subsets by hand takes forever. Let's sort the numbers instead.

Six is just one plus five, so in a sum, six acts exactly like one.

So only the remainder after dividing by five matters.

Make five boxes: remainder zero, one, two, three and four. Each box gets four numbers.

Which boxes clash? Remainders one plus four make five, a multiple of five.

So any box-one number plus any box-four number clashes. Six plus nine is fifteen. Eleven plus nineteen is thirty.

Boxes two and three clash the same way: two plus three is five.

And box zero clashes with itself: five plus ten is fifteen.

Two numbers from the same other box are safe: their remainders add to two, four, six or eight.

Three rules: at most one multiple of five, boxes one and four never mixed, two and three never mixed.

Start with the multiples of five: five, ten, fifteen and twenty.

We take none of them, or exactly one. That's one plus four: five ways.

Now boxes one and four. Think of them as two rival teams. Pick a side!

Option one: take nothing from either box. That's one way.

Option two: only box one. Each of its four numbers is in or out: two to the fourth, sixteen ways.

But one of those sixteen is the empty pick, already counted. So fifteen new ways.

Option three: only box four. Fifteen more, the same way.

One plus fifteen plus fifteen: thirty-one ways for this pair of boxes.

Boxes two and three are the same story: thirty-one ways again.

The three groups never touch each other, so we multiply their choices.

Five times thirty-one times thirty-one.

Thirty-one times thirty-one is nine hundred sixty-one. Times five: four thousand eight hundred five.

The answer is B, four thousand eight hundred five!

## Solution 2: count the banned

Here's a second way: count the forbidden picks, then subtract.

Boxes one and four hold eight numbers, so two to the eighth: two hundred fifty-six subsets.

Forbidden means at least one from each box: fifteen times fifteen, two hundred twenty-five.

Two hundred fifty-six minus two hundred twenty-five is thirty-one. It matches!

The multiples of five have sixteen subsets in all. The banned ones hold two or more.

Six pairs, four triples, and one with all four: eleven. Sixteen minus eleven is five.

When would you pick this way? When the forbidden picks are easy to describe and count.

## Common traps

Now, the traps. Choice A, four thousand eight hundred four, drops the empty set. But the question counts it.

Choice D, five thousand one hundred twenty, uses sixteen plus sixteen for each pair of boxes.

That counts the empty pick twice, in both pairs: five times thirty-two times thirty-two.

Choice C, four thousand nine hundred sixty, makes that slip in just one pair: five times thirty-one times thirty-two.

Choice E, fifteen thousand three hundred seventy-six, takes ANY subset of the multiples of five.

That's sixteen times thirty-one times thirty-one. But five plus ten is fifteen. Banned!

## Your turn: a variant

Your turn! Take subsets of one to twelve where no two numbers add up to a multiple of six.

Careful: check every box, not only the obvious partners.

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Now there are six boxes, with two numbers each. Boxes one and five clash, and so do two and four.

Here's the twist: three plus three is six! So box three clashes with itself, just like box zero.

So at most one of six and twelve, and at most one of three and nine: three ways each.

Each clashing pair of boxes: one plus three plus three, seven ways.

Three times three times seven times seven: four hundred forty-one.

## Recap

So, more or fewer than five thousand? Fewer: four thousand eight hundred five, just under!

Sort by remainder, find the boxes that clash, count each group, then multiply.

Keep exploring, and I'll see you next time!
