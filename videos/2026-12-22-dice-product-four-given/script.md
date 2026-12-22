# Three Dice, a Product That's a Multiple of Four: Is There a Four?

## The question

Multiply three dice, and five out of eight times, it is a multiple of four.

But how often is there a real four on one of the dice?

In this AMC 10-style puzzle, three fair six-sided dice are rolled.

We're told the product of the three numbers is a multiple of four.

Given that, what is the probability that at least one die shows a four?

Choice A: ninety-one over two hundred sixteen. B: one over two. C: two over three.

D: ninety-one over one hundred thirty-five. E: three over four.

Hi, I'm Vantee.

There are six times six times six, or two hundred sixteen, equally likely rolls.

The word given means we only keep the rolls whose product is a multiple of four.

So we need two counts: the rolls we keep, and the kept rolls that have a four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count what fails

Welcome back! Four is two times two, so the product needs at least two factors of two.

Let's sort the faces. One, three, and five are odd: zero factors of two.

Two and six have one factor of two each. Six is two times three.

And four has two factors of two, all by itself.

Let's count the rolls that FAIL, with fewer than two factors of two in total.

Zero factors means all three dice are odd: three times three times three, twenty-seven rolls.

Exactly one factor means one die is a two or a six, and the other two dice are odd.

Pick which die: three ways. Two or six: two ways. The odd dice: three times three.

That's three times two times nine, which is fifty-four rolls.

Twenty-seven plus fifty-four makes eighty-one rolls that fail.

So two hundred sixteen minus eighty-one leaves one hundred thirty-five rolls we keep.

And one hundred thirty-five over two hundred sixteen is five over eight. That was our hook!

Now count the rolls with at least one four. Again, count the opposite first.

No die shows a four: five choices per die. Five times five times five is one hundred twenty-five.

So two hundred sixteen minus one hundred twenty-five gives ninety-one rolls with a four.

Are all ninety-one inside our kept group? Yes! A four alone brings two factors of two.

So the answer is ninety-one over one hundred thirty-five. That's choice D.

## Solution 2: Two piles

Here's another way: split the kept rolls into two piles.

Pile one: the rolls with a four. We already know there are ninety-one.

Pile two: no four, but the product is still a multiple of four.

With no four, every factor of two comes from a two or a six. We need at least two of those.

Exactly two dice show two or six: the odd die can sit in three spots.

Then two times two for the even dice, and three for the odd one. That's thirty-six rolls.

All three dice show two or six: two times two times two, eight rolls.

So pile two has thirty-six plus eight, forty-four rolls.

Ninety-one plus forty-four is one hundred thirty-five. Same kept total, same answer!

When would you pick this way? When the good rolls are easy to sort into piles.

## Common traps

Choice A, ninety-one over two hundred sixteen, forgets the word given.

It divides by all two hundred sixteen rolls, not the one hundred thirty-five we keep.

Choice C, two over three, is the same as ninety over one hundred thirty-five.

Exactly one four: three spots for it, times five times five. That makes seventy-five.

Exactly two fours: three spots for the other die, times five. That makes fifteen.

Seventy-five plus fifteen is ninety. That's what you'd get if you missed four, four, four.

Choice B, one over two, treats four or no four like a coin flip.

But half of one hundred thirty-five is under sixty-eight, and pile one alone has ninety-one.

Choice E, three over four, is too big.

Three fourths of the kept rolls is over one hundred one, but only ninety-one have a four.

## Your turn: a variant

Your turn! Now roll just two dice.

Given that their product is a multiple of four, what's the chance at least one shows a four?

Pause the video and work it out!

*(Pause and try it: 5 s countdown)*

Fail first. Both dice odd: three times three, nine rolls.

One die two or six, the other odd: two spots, times two, times three, twelve rolls.

So thirty-six minus twenty-one leaves fifteen kept rolls.

With a four: thirty-six minus twenty-five, eleven rolls, and every one is kept.

The answer is eleven over fifteen. Did you get it?

## Recap

When you see the word given, first shrink the world to the outcomes that fit.

Count what fails and take it away. Then count your target inside what remains.

Keep that pencil moving!
