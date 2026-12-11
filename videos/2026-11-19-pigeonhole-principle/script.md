# AMC 8 Core Formula: The Pigeonhole Principle

## The formula

Thirteen kids in a room. Two of them MUST share a birthday month. Every time.

Hi, I'm Vantee.

It's the pigeonhole principle, and it shows up again and again on the AMC 8.

## What it says

Here's the idea. Put pigeons into holes. More pigeons than holes? Two pigeons must share.

The twelve months are the holes. The thirteen kids are the pigeons. Some month gets two kids.

Here's the formula. With k holes, to be sure some hole gets m pigeons,

you need k times m minus one, plus one pigeons.

For two in a hole, m is two. So it's k times one, plus one: one more than the holes.

The rules: every pigeon lands in exactly one hole. k counts the holes, not the pigeons.

And it promises that SOME hole gets m pigeons. It never says which one.

One more: each hole needs room for m minus one. If not, build the worst case by hand.

## Why it's true

Let's see why it's true. Try to dodge it: spread the kids out as much as we can.

The first twelve kids each get their own month. So far, no month has two.

Here comes kid number thirteen. January is taken. February is taken. Every month is taken!

Kid thirteen has to join someone, so one month has two. Thirteen is the fewest that's sure.

Now aim for three. Deal the kids out like cards: one to each month, then a second round.

That's twelve times two, twenty-four kids, and still no month has three.

Kid twenty-five has nowhere safe to go. One month must get a third kid.

In general, if no hole has m pigeons, each hole holds at most m minus one.

So k times m minus one is the biggest safe crowd. One more pigeon breaks it.

So the formula isn't magic. It's the worst case, plus one.

## Example 1: same ones digit

Example one. Whole numbers are picked from one to thirty, with no repeats.

What's the fewest picks to be sure two of them have the same ones digit?

Which idea fits? To be sure is a pigeonhole signal. So what are the holes?

The holes are the ones digits, zero through nine: ten holes. We want two picks in one hole, so m is two.

Worst case: one through ten. That's ten numbers with ten different ones digits.

The next pick must match one of them. Ten times one, plus one: eleven picks!

## Example 2: dice sums

Example two is AMC 8-style.

Two dice are rolled again and again, and the sum is written down each time.

What's the fewest rolls to be sure some sum is written at least three times?

Choices: twelve, twenty-two, twenty-three, twenty-four, or thirty-four.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The holes are the sums, not the thirty-six ways the two dice can land.

The smallest sum is one plus one, two. The biggest is six plus six, twelve.

Two through twelve is eleven sums, and each one can be rolled. Eleven holes, and m is three.

Worst case: every sum written twice. Eleven times two is twenty-two rolls, and no sum has three.

One more roll gives some sum a third time. Eleven times two, plus one: twenty-three. The answer is C!

Twenty-two is the worst case itself: one roll short.

Twelve is eleven plus one. You'd get that for a sum written twice, not three times.

Twenty-four is what you'd get with twelve sums, two each. But no roll adds up to one.

And thirty-four is eleven times three, plus one. That guarantees FOUR times.

## Example 3: twice another

Example three is a challenge. Different whole numbers are picked from one to twenty.

What's the fewest picks to be sure that one of them is exactly twice another?

Choices: eleven, thirteen, fourteen, fifteen, or sixteen.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

This time we build our own holes: boxes where two picks from one box are a number and its double.

So pair small numbers with their doubles: one and two, three and six, four and eight.

Then five and ten, seven and fourteen, nine and eighteen. That's six pairs.

Eight numbers are left over. Each one gets a box of its own.

Their doubles go past twenty, and halves like six, eight and ten are taken. So each gets its own box.

Six pairs plus eight singles: fourteen boxes. We want two in one box, so m is two.

Fourteen times one, plus one: fifteen picks put two in one box. A number and its double!

But could fourteen picks be enough? Let's build the worst case: one from each box.

Take one, three, four, five, seven and nine, plus all eight singles.

No number here is twice another. Fourteen picks can dodge it, and fifteen can't. The answer is D!

So eleven, thirteen and fourteen are all too few: the safe set has fourteen numbers.

Sixteen is sure to work, but it isn't the fewest.

## Common traps

Trap one: stopping at the worst case. Twelve kids can all have different months,

so twelve is one short. The worst case dodges it, so always add one.

Trap two: wanting one particular hole. A drawer has seven red, five blue and three green socks.

Two socks of the same color? Three colors, so three plus one: four socks.

But two BLUE socks? Now the worst case grabs all seven red and all three green first.

Seven plus three is ten socks, then two blue: twelve socks, not four.

Pro tip: it works backwards too. Twenty-five kids, twelve months? Divide: two, with one kid left over.

Round UP: some month has at least three. Twenty-four over twelve is exactly two: only two promised.

## Last video's challenge

Before we wrap up: last video's challenge!

Call the digits a, b, c. The middle digit never moves, so it cancels. The new number minus the old is ninety-nine times c minus a.

Two hundred ninety-seven over ninety-nine is three. So c is a plus three, and a can be one through six.

Six choices for a, times ten for the middle digit: sixty. Forget the middle, and you'd get six, a trap! The answer is D!

## Your challenge

Now here's your challenge!

Different whole numbers are picked from one to thirty. What's the fewest picks to be sure two of them add up to exactly thirty? A, fourteen. B, fifteen. C, sixteen. D, seventeen. Or E, thirty.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: with k holes, m minus one in each is safe. One more pigeon forces m in some hole.

We matched ones digits, counted the sums of two dice, and built our own boxes for doubles.

Find the holes, build the worst case, then add one. Keep exploring!
