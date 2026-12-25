# 125 Cubics: How Many Factor Nicely? | AMC 10 Algebra

## The question

The tempting answer is five. That's a trap!

More polynomials are hiding. Can you find them all?

Hi, I'm Vantee.

Here's an AMC 10-style question. Look at x cubed, plus a x squared, plus b x, plus c.

Each of a, b and c is a whole number from negative two to two.

How many of these can be written as x minus r, times x minus s, times x minus t?

Here r, s and t are integers, and they don't have to be different.

The choices: five, nine, twelve, fourteen, or seventeen.

The numbers r, s and t are the roots. They make the polynomial equal zero.

So we want lists of three integer roots that keep a, b and c small.

Order doesn't matter, and different lists make different polynomials. So let's count lists!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Split on zero

Let's multiply out. To build x squared, use one root at a time. That gives the sum of the roots.

To build plain x, multiply the roots in pairs, then add. Call that the pair sum.

With no x at all, we use all three roots. That's their product.

The sum and the product get a minus sign. But our range allows both signs, so that's fine.

So the sum, the pair sum and the product must each be from negative two to two.

Let's test one, negative one and two. The sum is two, so that passes.

The pairs give negative one, negative two and two. They add to negative one. That passes too.

The product is negative two. All three pass, so this list counts!

Now split into two cases. In case one, no root is zero.

Ignore the signs, and the product is one or two. So the root sizes are one, one, one, or one, one, two.

With sizes one, one, one, matching signs fail. The sum would be three or negative three.

Mixed signs work. That gives one, one, negative one, and one, negative one, negative one.

With sizes one, one, two, give the two ones opposite signs. Then two and negative two both pass.

What if the two ones match? A two with the same sign makes the sum four or negative four.

A two with the other sign makes the pair sum one minus two minus two. That's negative three!

So case one has four lists. In case two, some root is zero, so the product is zero. That passes!

Every pair with that zero vanishes too. So just check the sum and product of the other two roots.

If one of those is also zero, the last root can be anything from negative two to two. That's five lists.

If neither is zero, their sizes multiply to one or two. So we have one and one, or one and two.

One and one passes with any signs: both positive, both negative, or one of each. That's three.

One and two need opposite signs, or the sum is three or negative three. That's two more.

Five plus three plus two makes ten lists, each with a zero.

Four plus ten is fourteen. The answer is D!

## Use a mirror

Here's a second way: a mirror. Flip the sign of every root.

The sum flips its sign, and so does the product. The pair sum stays the same.

So if a list passes, its mirror does too. We only need the sums that aren't negative.

Every root is from negative two to two, as we saw. So let's list by the biggest root.

For sum two, there are four lists. Two, two, negative two has product negative eight, so three pass.

For sum one, there are four again. Two, one, negative two has product negative four, so three pass.

For sum zero, there are five lists. Three of them have a pair sum below negative two.

That leaves zero, zero, zero, and one, zero, negative one. Each one is its own mirror.

Three plus three is six. Double it for the mirrors, then add two. That's fourteen again!

Splitting on zero shows how big the roots can get. The mirror is a quick double-check.

## Common traps

Now the traps. Choice A, five, counts only the lists with three different roots.

Choice B, nine, is what you'd get if you never used zero more than once in a list.

Choice C, twelve, is what you'd get if you missed two zeros with two, and two zeros with negative two.

Choice E, seventeen, is what you'd get if you let in the three lists with a bad pair sum.

## Your turn: a variant

Your turn! Same question, but now a, b and c must each be zero, one, two or three.

Pause here, and think about which signs the roots can have!

*(Pause and try it: 5 s countdown)*

If x is positive, x cubed is positive, and nothing gets subtracted. So we never reach zero.

So no root is positive. That makes a the sum of the three sizes, and a is at most three.

Three zeros is one list. Two zeros with a one, a two or a three makes three more.

Then come zero, one, one, and zero, one, two. Last, we have one, one, one.

Their pair sums and products never pass three. So the answer is seven!

With integer roots, small coefficients keep the roots small. So you can list them all.

Split on zero, check the sum, the pair sum and the product, and let roots repeat.

Now go try the variant again without me!
