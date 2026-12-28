# P(0) = 30, P(1) = 12: Which Roots Fit? | AMC 10 Polynomials

## The question

A secret polynomial has integer coefficients, and you see just two outputs.

How many integers could be its roots? Guess now!

Here's the AMC 10-style question. A polynomial P of x has integer coefficients.

P of zero is thirty, and P of one is twelve.

For how many integers r is it possible that P of r is zero?

Choice A: three. Choice B: four. Choice C: seven. Choice D: eight. Choice E: sixteen.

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

Compare r with the input zero. Subtracting zero leaves r, and the outputs are thirty apart.

So r divides thirty. It could be one, two, three, five, six, ten, fifteen or thirty.

The negative versions of those divide thirty as well. That makes sixteen suspects!

Now compare r with the input one. The outputs are twelve apart, so r minus one divides twelve.

Test one. One minus one is zero, and zero times an integer never makes twelve. Out!

Two, three and five become one, two and four. Those all divide twelve, so they stay.

Six, ten, fifteen and thirty become five, nine, fourteen and twenty-nine. None divides twelve. Out!

Now take negative one, negative two, negative three and negative five. Subtract one from each.

You get negative two, negative three, negative four and negative six. All divide twelve, so they stay!

The last four become negative seven, negative eleven, negative sixteen and negative thirty-one. All out!

But surviving isn't proof. We still need a real polynomial for each survivor.

Look at three, times x minus two, times x minus five.

At zero it gives thirty, and at one it gives twelve. So two and five are both possible!

For the root three, use x minus three, times four x minus ten. It fits both clues too.

Two more machines fit. One has roots negative one and negative five, the other negative two and negative three.

Three positive roots and four negative ones are possible. The answer is choice C: seven!

## Solution 2: pull out the root

Here's another way. If r is a root, then P of x is x minus r, times Q of x.

Dividing by x minus r never makes fractions. So Q has integer coefficients too.

Put in one. Now one minus r, times an integer, makes twelve.

Put in zero. Now negative r, times an integer, makes thirty.

Twelve has fewer divisors than thirty, so start with twelve. That gives twelve suspects for r.

Negative eleven, zero, four, seven and thirteen don't divide thirty. Cross them out, and seven are left.

Now build one. If r is three, Q of zero must be negative ten, and Q of one must be negative six.

A straight line does that. It goes up four each step: four x minus ten. No fractions!

Any two integer outputs at zero and one give a line like that. So all seven survivors work.

Pick this way to build the polynomial. Pick the gap rule to cut the list fast.

## Common traps

Choice A, three, is what you'd get by counting only the positive roots: two, three and five.

Choice B, four, is what you'd get by counting only the negative roots.

Choice D, eight, is what you'd get by counting the positive divisors of thirty, and nothing else.

Choice E, sixteen, counts the negative divisors too. But it never uses the clue P of one.

## Your turn: a variant

Your turn! P has integer coefficients again. P of zero is twenty, and P of one is six.

How many different integers can be a root of such a polynomial?

Pause here, and find your suspects first!

*(Pause and try it: 5 s countdown)*

Six has fewer divisors than twenty, so start with six. That means r minus one divides six.

So r is negative five, negative two, negative one, zero, two, three, four or seven.

But r must divide twenty as well. That knocks out zero, three and seven.

The straight line trick builds a polynomial for each one left. So five integers are possible!

## Recap

With integer coefficients, the gap between two inputs always divides the gap between their outputs.

Use it to cut the list. Then build a polynomial for each survivor.

You have got this!
