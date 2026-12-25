# 1, 11, 111… When Does 99 Divide It? | AMC 8 Divisibility

## The question

A number made only of ones. How many until ninety-nine divides it?

Hi, I'm Vantee.

Here's an AMC 8-style question. A number is written with n ones in a row, and no other digits.

What is the smallest n for which it is divisible by ninety-nine?

The choices are nine, eleven, eighteen, twenty-two, and ninety-nine.

So n is how many ones we write. It's not the number itself.

With three ones, for example, n is three, and the number is one hundred eleven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two digit tests

Welcome back! Ninety-nine is nine times eleven, so let's test for nine and eleven.

They share no factor bigger than one. So if both divide a number, ninety-nine divides it too.

Nine first. The digits must add up to a multiple of nine.

With n ones, the digits add up to n. So n must be a multiple of nine.

Now eleven. Go through the digits with plus, minus, plus, minus.

Eleven divides the number exactly when the result is zero, or another multiple of eleven.

Here that's one minus one, plus one minus one. Each pair cancels to zero.

If n is even, every one has a partner. The result is zero, so eleven divides it.

If n is odd, one of them is left over. The result is one, and that's not a multiple of eleven.

So n must be even.

Now put them together: a multiple of nine that's also even.

Nine itself is odd, so it fails. Let's try the next multiple of nine. It's even!

So n is eighteen. Choice C!

## Solution 2: chop it into pairs

Here's another way: chop the number into pairs of digits, starting from the right.

Why pairs? One hundred is ninety-nine plus one. So one hundred of something is ninety-nine of it, plus one more.

Take one thousand one hundred eleven. That's eleven hundreds, plus eleven.

Take out eleven ninety-nines, and eleven plus eleven is left. Longer numbers work too: just add the pairs!

So if n is even, we're adding elevens. Nine elevens make ninety-nine, so we need nine pairs. That's eighteen ones.

If n is odd, a single one sits in front. Some elevens plus one is never a multiple of eleven, so that fails.

Want to see it? Divide eighteen ones by ninety-nine, and there's no remainder. Look at those digits!

When would you pick this one? When you're dividing by ninety-nine, pairs do both tests at once.

## Common traps

Choice A, nine, passes the test for nine. But nine is odd, so it fails the test for eleven.

Choice B, eleven, sounds like it should work for eleven. But eleven is odd too, so a one is left over.

Choice D, twenty-two, is even, so eleven is happy. But the digits add up to twenty-two, and that's not a multiple of nine.

Choice E, ninety-nine, is what you'd get if you mixed up n with the number we divide by.

And it doesn't even work: with ninety-nine ones, n is odd, so it fails the test for eleven.

## Your turn: a variant

Your turn! Now the number is written with n threes in a row, and no other digits.

What is the smallest n for which it is divisible by ninety-nine?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

The test for eleven works as before. The threes cancel in pairs, so n must be even.

For nine, the digits add up to three times n. That's a multiple of nine only when n is a multiple of three.

So n is even, and also a multiple of three. The smallest one is…

Six threes in a row.

Check it: ninety-nine times three thousand three hundred sixty-seven is six threes in a row!

## Recap

The big idea: split ninety-nine into nine and eleven, and make sure both tests pass.

The test for nine adds the digits. The test for eleven pairs them up.

Have fun with all those ones, and I'll see you soon!
