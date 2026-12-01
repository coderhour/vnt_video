# Ten Balls, Five Boxes in a Circle | AMC 10-Style Level 5

## The question

Ten balls, five boxes: two neighbor pairs can both be overloaded, but only if they share a box.

Five boxes sit in a circle, numbered one to five. Box five is next to box one.

We put ten identical balls into the boxes.

Every two neighboring boxes together may hold at most six balls. How many ways?

Choice A, one hundred twenty-six. Choice B, two hundred six. Choice C, two hundred seventy-six.

Choice D, three hundred twenty-six. Or choice E, three hundred seventy-six.

Hi, I'm Vantee.

The balls look alike, so only the count in each box matters. A box may be empty.

The circle has five neighbor pairs: one-two, two-three, three-four, four-five, and five-one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: subtract, then add back

Welcome back! Our strategy: count everything, then take away the bad ones.

With no rule, line up ten balls and four dividers. That's fourteen spots.

Pick the four divider spots: fourteen choose four, which is one thousand one ways.

Now call a neighbor pair heavy if it holds seven or more balls.

Key rule: a heavy pair leaves at most three balls for the boxes outside it.

Let's count the ways pair one-two is heavy. Sort by the balls in boxes three, four and five.

Zero balls there: boxes one and two share all ten, in eleven ways.

One ball there: three boxes to pick, times ten ways to split nine. That's thirty.

Two balls in three boxes: six ways, by balls and dividers again. Times nine splits, fifty-four.

Three balls: ten ways, times eight splits, is eighty.

Eleven plus thirty plus fifty-four plus eighty is one hundred seventy-five.

Five pairs, so we subtract five times that: eight hundred seventy-five.

But some placements have two heavy pairs. We subtracted those twice!

Can pairs one-two and three-four both be heavy? That needs seven plus seven, fourteen balls.

We only have ten. So two heavy pairs must share a box. Let's call that a hinge.

Each box can sit in the middle of a hinge, so there are five hinges.

Take the hinge around box two: pairs one-two and two-three.

Box one sits outside pair two-three. So box one, plus boxes four and five, hold at most three.

The same goes for box three. Box two just takes whatever is left.

Boxes four and five empty: boxes one and three each get zero to three. Four times four, sixteen.

One ball in boxes four and five: two ways. Boxes one and three get zero to two: two times nine, eighteen.

Two balls: three ways, times four, is twelve. Three balls: four ways, times one, is four.

Sixteen plus eighteen plus twelve plus four: fifty ways for each hinge.

Can three pairs be heavy? Any three pairs on this circle include two that share no box. So no.

So we add back five times fifty, which is two hundred fifty.

One thousand one, minus eight hundred seventy-five, plus two hundred fifty...

is three hundred seventy-six. That's choice E!

## Solution 2: sort the bad ones

Second way, with no adding back: a bad placement has exactly one heavy pair, or exactly one hinge.

Hinges: five of them, fifty each. That's two hundred fifty bad placements.

Only boxes one and two heavy: from one hundred seventy-five, remove its two hinges, fifty each.

That leaves seventy-five. Five pairs give three hundred seventy-five.

Bad placements: two hundred fifty plus three hundred seventy-five, which is six hundred twenty-five.

One thousand one minus six hundred twenty-five is three hundred seventy-six again.

When would you pick this way? When you want each bad case counted exactly once.

## Common traps

Choice A, one hundred twenty-six, is what you'd get if you never add back.

Choice B, two hundred six, adds back only the sixteen hinge cases with boxes four and five empty.

Choice C, two hundred seventy-six, adds back just three hinges, missing both that use pair five-one.

Choice D, three hundred twenty-six, adds back four hinges, missing one of those two.

## Your turn: a variant

Your turn! Four boxes in a circle, and eight identical balls.

Every two neighboring boxes hold at most five balls. How many ways?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

No rule: eleven choose three, one hundred sixty-five ways.

Opposite pairs can't both be heavy, and a heavy pair leaves at most two balls outside it.

Nine, plus eight times two, plus seven times three: forty-six. Times four pairs: one hundred eighty-four.

Each hinge gives nine plus four plus one, fourteen. Four hinges: fifty-six.

One hundred sixty-five, minus one hundred eighty-four, plus fifty-six, is thirty-seven!

## Recap

Count the bad cases, then add back only the overlaps that can really happen.

Here, the ten balls told us only pairs sharing a box can overlap.

See you at the next one!
