# P(1) = 2026, P(2026) = 1: Where's 0? | AMC 10 Polynomials

## The question

Many integer-coefficient polynomials swap one and two thousand twenty-six.

Yet all their integer roots fit on one hand!

Here's the AMC 10-style question. A polynomial P of x has integer coefficients.

P of one is two thousand twenty-six, and P of two thousand twenty-six is one.

How many different integers r can be a root of such a polynomial?

Choice A: zero. Choice B: one. Choice C: two. Choice D: three. Choice E: four.

Hi, I'm Vantee.

Think of P as a machine. A root is an input that makes the machine give zero.

Many machines fit the two clues. We collect every integer that is a root of at least one of them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: compare the gaps

Welcome back! Let's test a small machine: x squared plus three x.

Put in two, and out comes ten. Put in five, and out comes forty.

The inputs are three apart. The outputs are thirty apart, and three divides thirty. Is that luck?

No! Five squared minus two squared is five minus two, times five plus two.

And three times five, minus three times two, is three times the same five minus two.

Higher powers work the same way: a minus b is always a factor. And plain numbers cancel.

So with integer coefficients, a minus b always divides P of a minus P of b.

Now let r be a root. That means P of r is zero.

Compare r with two thousand twenty-six. The outputs are zero and one, just one apart.

So r minus two thousand twenty-six divides one. It has to be one or negative one.

That leaves two suspects: two thousand twenty-five and two thousand twenty-seven.

Use the other clue. Compare r with the input one. The outputs are two thousand twenty-six apart.

So r minus one must divide two thousand twenty-six.

Test two thousand twenty-five. Subtract one to get two thousand twenty-four.

That fits into two thousand twenty-six once, with two left over. So this suspect is out!

Test two thousand twenty-seven. Subtract one to get two thousand twenty-six, and that divides itself. It survives!

But surviving isn't proof. We still need a real polynomial with that root.

The two outputs just swap the two inputs. Each pair adds up to two thousand twenty-seven.

So use two thousand twenty-seven minus x. It turns one into two thousand twenty-six, and two thousand twenty-six into one.

Put in two thousand twenty-seven, and out comes zero. It really is a root!

Just one integer can be a root. The answer is choice B: one!

## Solution 2: pull out the root

Here's another way. If r is a root, then P of x is x minus r, times Q of x.

Dividing by x minus r never makes fractions. So Q has integer coefficients too.

Put in two thousand twenty-six. Now two thousand twenty-six minus r, times an integer, makes one.

So two thousand twenty-six minus r is one or negative one. The same two suspects!

Next, put in one. If r is two thousand twenty-five, one minus r is negative two thousand twenty-four.

Times an integer, that never makes two thousand twenty-six. Out!

If r is two thousand twenty-seven, one minus r is negative two thousand twenty-six. So Q of one is negative one.

Let Q be negative one all the time. Then P of x is two thousand twenty-seven minus x. There's our machine!

Pick this way to build the polynomial. Pick the gap rule to cut the list fast.

## Common traps

Choice C, two, stops at the first clue. But P of one knocks out two thousand twenty-five.

Choice A, zero, is what you'd get if you tried two thousand twenty-five and forgot two thousand twenty-seven.

Choice D, three, is what you'd get by also counting two thousand twenty-six. But P gives one there, not zero.

Choice E, four, is how many positive divisors two thousand twenty-six has. That uses only the clue P of one.

## Your turn: a variant

Your turn! P has integer coefficients again. P of zero is six, and P of four is two.

How many different integers can be a root of such a polynomial?

Pause here, and find your suspects first!

*(Pause and try it: 5 s countdown)*

P of four is two. So r minus four divides two. It's one, two, negative one, or negative two.

That gives four suspects: two, three, five and six.

P of zero is six, so r divides six. That knocks out five.

Now build. Six minus x gives six at zero, two at four, and zero at six. So six works.

Next, x minus two, times x minus three. It gives six at zero, and two at four.

Its roots are two and three. With six, that makes three possible roots!

## Recap

With integer coefficients, the gap between two inputs always divides the gap between their outputs.

Use it to cut the list. Then build a polynomial for each survivor.

Happy solving!
