# Term Minus Position: Add 30 Terms | AMC 10-Style Level 4

## The question

Which is bigger: one plus two, up to thirty, or this strange thirty-term sum?

Guess first!

A sequence starts with term one equal to two.

Then term n plus one equals n, plus one over the quantity n minus term n.

What do the first thirty terms add up to?

Choice A: four hundred thirty-five. B: four hundred forty-five. C: four hundred fifty.

D: four hundred sixty. E: four hundred sixty-five.

Hi, I'm Vantee.

Think of a machine. It takes n minus the current term, and flips it: one over that.

Then it adds n, and out comes the next term.

We need the sum of thirty terms. That's a lot of flipping, so let's hunt for a pattern.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: rows of three

Let's run the machine. Term one is two, and n is one.

One minus two is negative one, and one over negative one is negative one.

Add n, which is one, and term two is zero.

Now n is two. Two minus zero is two, so term three is two plus one over two: two and a half.

Now n is three. Three minus two and a half is a half. One over a half is two, so term four is five.

Keep going: term five is three, and term six is five and a half.

Line them up in rows of three. Two, zero, two and a half. Then five, three, five and a half.

Each term in the second row is exactly three more than the one above it!

Is that luck? No. From term one to term four, the term went up three, and so did n.

So the quantity n minus the term stays the same, and so does one over it. Only the added n is three bigger.

So the next term is three more too, and so is the one after that. It never stops!

Row one adds to four and a half.

Three spots, each three more. So every row adds up to nine more than the row before.

Thirty terms make ten rows. Ten copies of four and a half make forty-five.

Now the extra blocks of nine: none in row one, one in row two, and so on, up to nine of them in row ten.

Zero plus one, all the way up to nine, is forty-five. And forty-five nines make four hundred five.

Forty-five plus four hundred five is four hundred fifty. The answer is C!

## Solution 2: subtract the position

Three spots later, three more. The positions grow just like that, so let's take them away.

Take each term minus its position. We'll call that the gap.

Two minus one is one. Zero minus two is negative two. Two and a half minus three is negative one half.

Next, five minus four is one again. Then negative two, and negative one half. The gaps repeat!

Let's prove it. In the rule, n minus the term is the gap with its sign flipped.

So the next term is n, minus one over the gap.

Subtract its position, n plus one. The next gap is negative one, minus one over the gap.

One gives negative two. That gives negative one half. And that gives one. It's a loop of three!

Each term is its position plus its gap. So let's add the positions and the gaps separately.

One up to thirty makes fifteen pairs of thirty-one. That's four hundred sixty-five.

One loop of gaps, one minus two minus one half, adds to negative one and a half.

Thirty terms means ten loops of gaps. That's negative fifteen.

Four hundred sixty-five minus fifteen is four hundred fifty. That's choice C again!

So one up to thirty was the bigger sum, by fifteen. Did you guess it?

When would you pick this one? When the terms climb about as fast as their positions.

## Common traps

Choice E, four hundred sixty-five, is one up to thirty alone. The gaps never got added.

Choice D, four hundred sixty, is what you'd get if the gap negative one half became plus one half.

Choice B, four hundred forty-five, is what you'd get if you count only the negative two in each loop.

Choice A, four hundred thirty-five, is one up to twenty-nine.

That's what you'd get if you add only the plain n from each step, and skip the rest.

## Your turn: a variant

Your turn! Same rule, but now term one is negative one.

What do the first nineteen terms add up to?

Pause here and see if you can find the loop!

*(Pause and try it: 5 s countdown)*

The first gap is negative one minus one: negative two. Next come negative one half, then one, and repeat.

Nineteen terms make six full loops, plus one leftover gap: negative two.

Six loops give negative nine. With the leftover, that's negative eleven.

One up to nineteen is one hundred ninety. Minus eleven leaves one hundred seventy-nine.

## Recap

The big idea: take away the part that grows, and check if what's left repeats.

Then add the two parts separately, and watch for leftovers at the end.

Keep exploring!
