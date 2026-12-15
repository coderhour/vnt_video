# Palindrome Polynomial: Add r/(r²+1) | AMC 10 Algebra

## The question

The tempting answer is five over twelve. It's wrong, and here's the trap.

Four roots hide in two pairs.

Hi, I'm Vantee.

Here's the question. Take x to the fourth, minus ten x cubed, plus twenty-six x squared,

minus ten x, plus one. Set it equal to zero.

It has four real roots, r one to r four. For each root, find r over r squared plus one. Add them up.

Choice A, one over three. Choice B, five over twelve. Choice C, one over two.

Choice D, two over three. Or choice E, five over six.

So we add four fractions, one for each root.

Now look at the coefficients: one, minus ten, twenty-six, minus ten, one.

They read the same forwards and backwards, like a palindrome! That's our clue.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split it into two quadratics

Welcome back! Let's try to split it into two smaller palindrome quadratics.

Our guess: x squared minus a x plus one, times x squared minus b x plus one.

Multiply them out with a three by three box.

The x cubed boxes are minus b x cubed and minus a x cubed. So a plus b is ten.

The x squared boxes are one, a times b, and one. So a b plus two is twenty-six.

That makes a times b twenty-four. What adds to ten and multiplies to twenty-four?

Four and six! The x boxes check out too: minus four x and minus six x make minus ten x.

So it's x squared minus four x plus one, times x squared minus six x plus one.

Their discriminants, twelve and thirty-two, are positive. So each gives two real roots.

Take a root r of the first quadratic. Then r squared minus four r plus one is zero.

Move the four r over: r squared plus one equals four r.

That's the bottom of our fraction! So r over r squared plus one is r over four r.

The r's cancel, and each root of the first quadratic gives one over four.

The same move on the second quadratic gives one over six, for each of its roots.

Add all four: one over four, twice, plus one over six, twice.

That's one over two plus one over three, which is five over six. The answer is E!

## Solution 2: let u = x + 1/x

Here's a faster way, made for palindrome polynomials.

Start with the fraction. Divide its top and bottom by r.

The top becomes one. The bottom becomes r plus one over r.

So call that u. Each fraction is just one over u.

Now divide the whole equation by x squared. That's safe: zero isn't a root.

We get x squared plus one over x squared, minus ten times x plus one over x, plus twenty-six, equals zero.

Square u: u squared is x squared, plus two, plus one over x squared.

So x squared plus one over x squared is u squared minus two.

Swap it in: u squared minus two, minus ten u, plus twenty-six. That's u squared minus ten u plus twenty-four.

It factors as u minus four, times u minus six. So u is four or six.

Here's the key. A root r and its partner, one over r, give the SAME u.

So each u is shared by two of the roots. The sum is two over four, plus two over six. Five over six again!

Which way when? Splitting needs friendly numbers. The u trick works on any palindrome of degree four.

## Common traps

Choice B, five over twelve, is the big trap. It adds one over four and one over six just once.

But each u belongs to two roots, so each fraction counts twice.

Choice C, one over two, is what you'd get using only the two roots with u equal to four.

Choice A, one over three, uses only the two roots with u equal to six.

Choice D, two over three, is what you'd get if all four roots had u equal to six.

But only two roots have u equal to six. The other two have u equal to four.

## Your turn: a variant

Your turn. Take x to the fourth, minus eight x cubed, plus seventeen x squared,

minus eight x, plus one, equals zero. It has four real roots too.

Find the same sum: r over r squared plus one, for all four roots.

Pause and try it. Comment your answer below!

*(Pause and try it: 5 s countdown)*

Divide by x squared, and let u be x plus one over x.

We get u squared minus two, minus eight u, plus seventeen. That's u squared minus eight u plus fifteen.

It factors as u minus three, times u minus five. So u is three or five.

Each u belongs to two roots. So the sum is two over three plus two over five.

That's ten over fifteen plus six over fifteen, which is sixteen over fifteen!

## Recap

Here's the key idea. Palindrome coefficients? Divide by x squared, and let u be x plus one over x.

And remember: r and one over r share one u, so every u counts twice.

You have got this!
