# How Many Numbers Does the Floor of k Root Two Hit?

## The question

The tempting answer is thirty-five. It's wrong, and the trap hides at the very end.

How many integers from one to fifty equal the floor of k root two, for some positive integer k?

The floor of a number is the greatest integer less than or equal to it.

Hi, I'm Vantee.

Let's test a few. Root two is between one and two, so its floor is one.

Two root two is root eight, between two and three. Its floor is two.

Three root two is root eighteen, between four and five. Its floor is four, so we skipped three!

Our job: count how many numbers from one to fifty get hit.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Walk in root-two steps

Picture a walk along the number line, where every step is root two long.

Cut the line into boxes, each one unit wide. Box one runs from one up to, but not including, two.

The floor tells us which box we land in. So how many boxes from one to fifty get hit?

Could two landings share a box? Two spots in the same box are always less than one apart.

But each step is root two long, and that's more than one. So every landing gets its own box!

That means we can count steps instead of boxes.

The very first step already passes one, so every landing is in box one or later.

Our last box is box fifty. It runs from fifty up to, but not including, fifty-one.

So k root two must be less than fifty-ONE, not fifty.

Both sides are positive, so we can square them. The left side becomes two k squared.

Fifty-one squared is two thousand six hundred one. So two k squared is less than that.

Divide by two, and k squared is less than one thousand three hundred and a half.

Thirty-six squared is one thousand two hundred ninety-six. That fits!

Thirty-seven squared is one thousand three hundred sixty-nine. Too big.

So k can be any whole number from one to thirty-six. The answer is D, thirty-six.

## Solution 2: Blocks of five steps

Here's a way with smaller numbers. Let's group our steps in blocks of five.

Five root two is root fifty, because twenty-five times two is fifty.

Root forty-nine is seven. So one block covers seven units, plus a tiny extra.

How tiny? Let's try one fourteenth. Square seven and one fourteenth.

We get forty-nine, plus one, plus a crumb. That's already more than fifty.

So the real extra is less than one fourteenth.

Now take seven blocks. That's thirty-five steps, covering forty-nine units plus seven extras.

Seven extras are less than seven fourteenths, or one half. So step thirty-five hits box forty-nine.

The next step is more than one, but less than one and a half.

So step thirty-six lands past fifty, but before fifty-one. It hits box fifty, our last box!

Every step has its own box, so thirty-six steps hit thirty-six boxes. Same answer!

When would you pick this one? When you want to check the edge without squaring big numbers.

## Common traps

Now the traps. Choice C, thirty-five, comes from making k root two less than fifty.

But step thirty-six lands between fifty and fifty-one. Its floor is fifty, so it counts!

Choice E, thirty-seven, comes from counting k equals zero. That gives zero, not on our list.

Choice B, thirty-four, is what you'd get if you stopped at box forty-eight.

But boxes forty-nine and fifty both get hit, so that's two too few.

Choice A, twenty-five, is what you'd get if every step were two long, hitting only even numbers.

Root two is shorter than two, so more boxes get hit.

## Your turn: a variant

Your turn! Let's change root two to root three.

How many integers from one to fifty equal the floor of k root three, for a positive integer k?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Root three is more than one, so again every landing gets its own box.

Box fifty ends just before fifty-one. So k root three must be less than fifty-one.

Square both sides. Three k squared is less than two thousand six hundred one.

Divide by three, and k squared is less than eight hundred sixty-seven.

Twenty-nine squared is eight hundred forty-one. It fits! Thirty squared is nine hundred. Too big.

So the answer is twenty-nine!

## Recap

When every step is longer than one, no box gets hit twice. So count the steps!

And box fifty runs all the way up to fifty-one, so the cutoff is fifty-one.

Now go try the variant again without me!
