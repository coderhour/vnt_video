# A Polynomial Copies 3ᵏ Five Times. Then? | AMC 10 Algebra

## The question

The tempting answer is two hundred forty-three. It's wrong.

Five perfect matches don't promise a sixth match.

A polynomial P of x has degree at most four.

P of k equals three to the k, for k equals zero, one, two, three and four.

What is P of five?

Choice A: one hundred seventy-nine. Choice B: two hundred eleven.

Choice C: two hundred twenty-seven. Choice D: two hundred forty-three. Choice E: two hundred seventy-five.

Hi, I'm Vantee.

So P hits one, three, nine, twenty-seven and eighty-one.

But three to the x is not a polynomial. At five, P may split away from it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a difference table

Let's use a tool built for polynomials: a difference table.

Write the five values in a row. Under each pair, write the next value minus the one before.

Each new row lowers the degree by one.

So for degree at most four, row four of the differences is a constant.

Row one: two, six, eighteen, fifty-four.

Row two: four, twelve, thirty-six.

Notice that each row is the row above it, times two.

Row three: eight and twenty-four.

Row four: just sixteen. That's our constant.

Put another sixteen in row four, then build back up by adding.

Twenty-four plus sixteen is forty. Thirty-six plus forty is seventy-six.

Fifty-four plus seventy-six is one hundred thirty.

Eighty-one plus one hundred thirty is two hundred eleven.

So P of five is two hundred eleven. The answer is B!

Why not two hundred forty-three? Look at the real three to the k.

The real row four keeps growing. The next entry would be forty-eight, not sixteen.

That gap of thirty-two climbs straight up the table.

So three to the fifth sits exactly thirty-two above P of five.

## Solution 2: three is one plus two

Here's a faster way. Write three as one plus two.

Three to the k is one plus two, multiplied k times.

Expand it: from each bracket, take the one or the two.

Take the two from j brackets. That's k choose j ways, each worth two to the j.

For k equals five, Pascal's row is one, five, ten, ten, five, one.

So the terms are one, ten, forty, eighty, eighty and thirty-two.

They add up to two hundred forty-three. The last term is two to the fifth.

Now the key fact: k choose j is a polynomial in k, of degree j.

For example, k choose two is k times k minus one, all divided by two.

Keep only the terms up to j equals four. That's a polynomial of degree four.

For k up to four, the dropped j equals five term is zero. You can't choose five from fewer than five!

So it matches three to the k at all five points.

Only one polynomial of degree at most four fits five points, so it must be P.

At five, the one missing term is thirty-two. Two hundred forty-three minus thirty-two is two hundred eleven.

Same answer! Pick this way when the base splits as one plus something.

## Common traps

Choice D, two hundred forty-three, is what you'd get by trusting the pattern. At five, P and three to the k split.

Choice E, two hundred seventy-five, is what you'd get by adding the thirty-two instead of subtracting it.

Choice C, two hundred twenty-seven, is what you'd get by subtracting two to the fourth, sixteen.

Choice A, one hundred seventy-nine, is what you'd get by subtracting two to the sixth, sixty-four.

## Your turn

Your turn! Now Q of x has degree at most two.

Q of k equals five to the k, for k equals zero, one and two. Find Q of three.

Pause the video and try it. What does five split into?

*(Pause and try it: 5 s countdown)*

Five is one plus four, so the missing term is four to the third: sixty-four.

Five to the third is one hundred twenty-five. So Q of three is sixty-one.

Check with a table: row one is four and twenty, and row two is just sixteen.

Build back up: twenty plus sixteen is thirty-six. Twenty-five plus thirty-six is sixty-one. It matches!

## Recap

When a polynomial matches a power, split the base as one plus something.

Matched at zero up to four, P keeps every term but the top one at five. Subtract it!

You've got this. See you at the next one!
