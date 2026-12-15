# 2, 5, 13, 35... Which Terms Are Multiples of 5 or 13?

## The question

The tempting answer is one hundred fifty. It's wrong.

The trap: subtracting an overlap that isn't there.

Hi, I'm Vantee.

Here's the question. A sequence starts with two, then five.

Each new term is five times the last term, minus six times the one before.

How many of the first two hundred forty terms are divisible by at least one of five and thirteen?

Choice A: one hundred twenty. B: one hundred forty. C: one hundred fifty.

Choice D: one hundred sixty. Or E: one hundred eighty.

Let's build a few terms. Five times five, minus six times two, is thirteen.

Next, five times thirteen, minus six times five, is thirty-five. Then ninety-seven.

The terms grow fast, so we need a pattern: which positions give a multiple of five, or of thirteen?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Remainder machine

Welcome back! First, the multiples of five. Look at the rule again.

The part five times the last term is always a multiple of five.

So a term is a multiple of five exactly when six times the term two back is.

Six and five share no factor, so the term two places earlier must be a multiple of five.

Term two is five, a multiple. So terms four, six, eight, every even term is too.

Term one is two, not a multiple. So no odd term ever is.

From one to two hundred forty, that's one hundred twenty even terms.

Now thirteen. Let's keep only the remainders after dividing by thirteen.

Same rule on remainders: five times the last, minus six times the one before.

Start with two and five. Five times five, minus six times two, is thirteen. Remainder zero!

Next, five times zero, minus six times five, is minus thirty. Add thirty-nine: remainder nine.

Keep going the same way. Twelve terms later, two and five come back!

Each remainder depends only on the two before it, so the pattern repeats every twelve terms.

In each block of twelve, the zeros sit at terms three, seven and eleven. Every fourth term!

Two hundred forty is twenty blocks of twelve. Three zeros each makes sixty terms.

Do the two lists overlap? The multiples of five are the even terms.

The multiples of thirteen are terms three, seven, eleven, all odd. No overlap at all!

So the total is one hundred twenty plus sixty: one hundred eighty. The answer is E!

## Solution 2: Find the formula

Now a slicker way. Look at the terms again: two, five, thirteen, thirty-five, ninety-seven.

Two is one plus one. Five is two plus three. Thirteen is four plus nine.

Thirty-five is eight plus twenty-seven. Ninety-seven is sixteen plus eighty-one.

Powers of two plus powers of three! So term n is two to the n minus one, plus three to the n minus one.

It fits the rule: four is five times two, minus six, and nine is five times three, minus six.

Jump four terms ahead: the power of two gets times sixteen, the power of three times eighty-one.

Sixteen is thirteen plus three. Eighty-one is seventy-eight plus three.

So four terms later, we get three times the old term, plus a multiple of thirteen.

Three times a number is a multiple of thirteen only when the number itself is.

So just check the first four terms: two, five, thirteen, thirty-five. Only thirteen works.

That gives terms three, seven, eleven, and on to two hundred thirty-nine. Sixty again!

When would you pick this one? When you spot powers, jump ahead to where they line up.

## Common traps

Now the traps. One hundred fifty is what you'd get by subtracting thirty terms counted twice.

But the fives are even terms and the thirteens are odd. Nothing was counted twice.

One hundred forty is what you'd get if thirteen divided one term in every twelve. It divides three of them.

One hundred sixty takes every sixth term: forty, plus one hundred twenty. The real step is four.

And one hundred twenty counts only the multiples of five. It forgets thirteen.

## Your turn: a variant

Your turn! A new sequence starts with two, then three.

Each new term is three times the last term, minus two times the one before.

How many of the first forty terms are divisible by at least one of three and five?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

The terms are two, three, five, nine, seventeen. That's one plus a power of two!

The part three times the last term is a multiple of three. Term two is three, term one is two.

So every even term is a multiple of three, and no odd term is. That's twenty terms.

For five, jump four ahead: the term becomes sixteen times the old one, minus fifteen.

So check two, three, five, nine. Only five works: terms three, seven, up to thirty-nine. Ten terms.

They're all odd, so no overlap. Twenty plus ten is thirty!

## Recap

Recap: find the pattern for each divisor, then check the overlap before you subtract.

Remainders in a sequence like this repeat, so a few terms tell you the whole story.

Now go try the variant again without me!
