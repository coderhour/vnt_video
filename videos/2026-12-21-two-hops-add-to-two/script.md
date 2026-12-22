# f(f(n)) = n + 2: How Many Functions? | AMC 10-Style Level 5

## The question

The tempting answer here is ten. It's wrong, and the trap is sneaky.

Here's the question. A function f turns integers into integers.

Rule one: f of f of n equals n plus two. Use f twice, and you move up two.

Rule two: f of n is never more than ten away from n.

How many such functions are there?

Choice A: one. B: nine. C: ten.

Choice D: nineteen. E: twenty-one.

Hi, I'm Vantee.

Both rules must hold for EVERY integer, negative ones too.

Think of f as a hop: n hops to f of n. Rule two says no hop is longer than ten.

One function is easy to spot: f of n equals n plus one. Are there any others?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the hops

Welcome back! Let's follow the hops, starting from zero.

We don't know f of zero yet. Call it c, so zero hops to c.

Rule one from zero: f of f of zero is two. So c must hop to two.

Rule one from c: f of f of c is c plus two.

We know c hops to two, so two hops to c plus two.

Then c plus two hops to four, and four hops to c plus four.

Look at the size of each hop: c, then two minus c, then c again.

Going left works the same way. Say minus two hops to x.

Then x hops to zero, and zero hops to x plus two.

But zero hops to c. So x is c minus two, and the chain runs left forever.

So every even number hops by c. Now, can c be even?

If c is even, then c hops by c as well, landing on two c.

But c must hop to two. Two c equals two means c is one, and one isn't even!

So c is odd. Then c, c plus two, c minus two, and so on, hit every odd number.

Even numbers hop by c, and odd numbers hop by two minus c.

Check rule one: an even number hops c, then two minus c. Up two!

An odd number hops by two minus c, then by c. Up two again!

Now rule two. Both hops must be ten or less, either way.

The first hop is fine when c is from minus ten to ten.

Hop two minus c is fine when c is from minus eight to twelve.

Both at once: c is odd, from minus eight to ten.

That's minus seven, minus five, minus three, minus one, one, three, five, seven, nine.

Each odd c gives one function. Nine values, so the answer is nine, choice B!

## Solution 2: use f once more

Here's a faster way. Put f in front of both sides of rule one.

The right side becomes f of the number n plus two.

The left side is f twice, used on f of n. Rule one says that's f of n, plus two.

So shifting the input up two shifts the output up two!

That means all even numbers share one hop, a. All odd numbers share one hop, b.

If a were even, zero hops a, then a again. Two a equals two gives a equals one. Not even!

So a is odd, and a plus b is two. Same count: nine functions.

When would you pick this one? When you see f of f, use f one more time.

## Common traps

Choice A, one, finds f of n equals n plus one and stops. That's just c equals one.

Choice C, ten, checks only the first hop, so it counts the odd values of c from minus nine to nine.

But c equals minus nine fails: odd numbers hop two minus minus nine, eleven. Too far!

Choice D, nineteen, forgets that c must be odd. It counts every c from minus eight to ten.

But c equals two fails: zero hops to two, then two hops to four, not two.

Choice E, twenty-one, makes both slips. It counts every c from minus ten to ten.

## Your turn: a variant

Your turn! Now f of f of n equals n minus two.

And f of n is never more than six away from n. How many functions?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! Zero hops to c, then c hops to minus two.

An even c needs two c equals minus two, so c is minus one. Not even! So c is odd.

Hop c: c from minus six to six. Hop minus two minus c: c from minus eight to four.

So c is minus five, minus three, minus one, one, or three. The answer is five!

## Recap

When a rule has f of f, use f once more to get a shift rule.

Then split into even and odd, and check every hop against the limit.

You have got this!
