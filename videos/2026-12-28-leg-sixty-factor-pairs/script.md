# Leg of 60: Count the Right Triangles | AMC 10 Number Theory

## The question

Sixty, eight hundred ninety-nine, nine hundred one. That's a real right triangle!

How many right triangles with whole-number side lengths have a leg of length sixty?

Congruent ones count once. Is it twelve, thirteen, fourteen, twenty-two or twenty-seven?

Hi, I'm Vantee.

The legs are the two sides that make the right angle. So sixty is never the longest side.

And the same triangle, flipped or turned, counts only once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: List the factor pairs

Call the other leg b, and the longest side, the hypotenuse, c.

Pythagoras says sixty squared plus b squared equals c squared.

So c squared minus b squared is sixty squared, which is three thousand six hundred.

Here's the trick: c squared minus b squared equals c minus b, times c plus b.

So c minus b, times c plus b, is three thousand six hundred.

Now c minus b and c plus b differ by two times b, an even number.

So they're both even, or both odd. Their product is even, so both are even.

For example, nine times four hundred fails: c would be two hundred four and a half.

So write c minus b as two times u, and c plus b as two times v.

Then four times u times v is three thousand six hundred, so u times v is nine hundred.

And c minus b is the smaller one, so u is smaller than v.

Let's make a list of factor pairs of nine hundred, smaller factor first.

One and nine hundred, two and four hundred fifty, three and three hundred.

Four and two hundred twenty-five, five and one hundred eighty, six and one hundred fifty.

Nine and one hundred, ten and ninety, twelve and seventy-five, fifteen and sixty.

Eighteen and fifty, twenty and forty-five, twenty-five and thirty-six.

Thirty times thirty would make u equal v. Then b is zero, so it doesn't count.

Each pair gives one triangle: c is u plus v, and b is v minus u.

One and nine hundred give eight hundred ninety-nine and nine hundred one: our first triangle!

Twenty-five and thirty-six give the triangle eleven, sixty, sixty-one.

Different pairs give different triangles. So count the pairs on our list…

Thirteen triangles!

The answer is choice B.

## Solution 2: Count the divisors

Here's a faster way to count the factor pairs of nine hundred.

Nine hundred is two squared, times three squared, times five squared.

A divisor picks zero, one or two twos. The same for threes, and the same for fives.

That's three times three times three, so twenty-seven divisors.

One divisor, thirty, pairs with itself. The other twenty-six make thirteen pairs.

When would you pick this one? When a number has too many divisors to list.

## Common traps

Choice C, fourteen, is what you'd get keeping thirty and thirty. But that makes b zero.

Adding the triangle thirty-six, forty-eight, sixty gives fourteen too.

But there, sixty is the hypotenuse, not a leg.

Choice D, twenty-two, is what you'd get if you forgot that both factors must be even.

Three thousand six hundred has five times three times three, so forty-five divisors.

Sixty pairs with itself. The other forty-four make twenty-two pairs.

But nine of those pairs mix odd and even, like nine times four hundred. They give no triangle.

Choice E, twenty-seven, is what you'd get counting single divisors of nine hundred, not pairs.

Choice A, twelve, is what you'd get if you missed one pair, like twenty-five and thirty-six.

## Your turn: a variant

Your turn! How many right triangles with whole-number sides have a leg of twenty-eight?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Twenty-eight squared is seven hundred eighty-four. That's c minus b, times c plus b.

Both are even, so four u v is seven hundred eighty-four, and u v is one hundred ninety-six.

The pairs are one and one hundred ninety-six, then two and ninety-eight.

Next, four and forty-nine, then seven and twenty-eight.

Fourteen times fourteen makes b zero, so leave it out. That gives…

Four triangles! Did you get it?

## Recap

For a given leg, split its square into c minus b, times c plus b. Both even, or both odd.

Then count the pairs. Skip the equal pair, because it makes b zero.

Keep that pencil moving!
