# 1/2, 2/3, 3/4: What Is P(4)? | AMC 10 Polynomial Problem

## The question

Three over four, then four over five? Careful, that's a trap!

P of x is a polynomial of degree at most three.

P of k equals k over k plus one, for k equals zero, one, two and three.

What is P of four?

Choice A: three over five. Choice B: four over five. Choice C: one.

Choice D: six over five. Choice E: five over four.

Hi, I'm Vantee.

So we know four values of P: zero, one over two, two over three, and three over four.

The pattern is only promised up to three. After that, the degree decides what P does.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a difference table

Let's use a tool made for polynomials: a difference table.

Take the squares: one, four, nine, sixteen, twenty-five.

Subtract neighbors: three, five, seven, nine.

Subtract again: two, two, two. That row is constant!

Each subtraction lowers the degree by one. So degree three gives a constant third row.

Fractions are messy, so let's multiply every value by twelve.

That makes twelve times P of k equal to zero, six, eight and nine.

First row: six, two, one.

Second row: negative four, negative one.

Third row: negative one minus negative four is three. That's our constant!

Put another three in the third row, then build back up.

Negative one plus three is two. One plus two is three.

Nine plus three is twelve. So twelve times P of four is twelve.

Divide by twelve, and P of four is one.

The answer is C!

A surprise: k over k plus one stays below one, but P climbs all the way to one.

## Solution 2: a helper with four roots

Here's another way. At each known k, k plus one, times P of k, is just k.

So build a helper, Q of x. Take x plus one, times P of x, then subtract x.

Q is zero at all four known points: zero, one, two and three.

Multiplying by x plus one adds one to the degree, so Q has degree at most four.

Each root gives a factor, and there's only room for four.

So Q of x is a number c, times x, x minus one, x minus two and x minus three.

To find c, put in x equals negative one. Then x plus one is zero, and P drops out!

Zero minus negative one is one, so Q of negative one is one.

Negative one, negative two, negative three and negative four multiply to twenty-four.

So twenty-four c is one, and c is one over twenty-four.

Now put in x equals four. Four times three times two times one is twenty-four.

Twenty-four over twenty-four is one, so Q of four is one.

That means five times P of four, minus four, is one.

Five times P of four is five, so P of four is one. Same answer!

Pick this trick when one multiplier clears the fraction at every point you know.

## Common traps

Choice B, four over five, is what you'd get by trusting the pattern past three.

Choice E, five over four, is that same pattern fraction upside down.

Choice A, three over five, is what you'd get with c as negative one over twenty-four.

Choice D, six over five, is what you'd get if you add back five instead of four at the end.

## Your turn

Your turn! Now P has degree at most four.

P of k equals k over k plus one, for k equals zero through four. Find P of five.

Pause the video and try it. Watch the sign of c!

*(Pause and try it: 5 s countdown)*

Use the same helper, Q of x. This time it has five roots, zero through four.

Q of negative one is still one, but five negatives make negative one hundred twenty.

So c is negative one over one hundred twenty.

At five, the factors make positive one hundred twenty. So Q of five is negative one.

Six times P of five, minus five, is negative one. So six times P of five is four.

Four over six is two over three. P of five is two over three!

## Recap

Matching points don't make a pattern last forever. The degree decides what comes next.

Build a helper that is zero at every known input, then use one extra input to find c.

You have got this!
