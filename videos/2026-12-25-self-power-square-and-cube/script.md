# When Is nⁿ a Perfect Sixth Power? | AMC 10 Number Theory

## The question

The tempting answer is one hundred sixty-six. It's wrong!

It misses sneaky numbers, like eight.

Here's an AMC 10-style puzzle. Take a positive whole number n, up to one thousand.

Raise it to the power n. For how many values of n is that a perfect sixth power?

Hi, I'm Vantee.

Choice A: one hundred sixty-six. Choice B: one hundred seventy-one. Choice C: one hundred seventy-five.

Choice D: one hundred seventy-six. Choice E: one hundred eighty.

A sixth power is six equal copies multiplied together, like two to the sixth, which is sixty-four.

In our power, n is the base AND the exponent. For example, six to the sixth works right away.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Two Tests

Take six equal copies. You can group them as two groups of three, or as three groups of two.

So every sixth power passes two tests. It's a perfect square AND a perfect cube.

It works backwards too. In a square, each prime splits into two equal piles. In a cube, three.

So each prime's count is a multiple of two AND a multiple of three. That's a multiple of six!

Test one: is it a square? If n is even, pair up the copies. Ten to the tenth is ten to the fifth, squared.

If n is odd, one copy is left over. Nine to the ninth is a square, times one extra nine.

That extra copy has to be a square too. Nine is a square, so it passes!

So the square test says: n is even, or n is a perfect square.

Test two: is it a cube? Now group the copies in threes.

If n is a multiple of three, nothing is left over. It passes!

If one copy is left over, that extra n has to be a cube.

If two are left over, we're one copy short of a full group. So the missing n has to be a cube.

So the cube test says: n is a multiple of three, or n is a perfect cube.

We need both tests, so let's make a table: even or odd, multiple of three or not.

Box one: even, and a multiple of three. Both tests pass for free!

Those are the multiples of six. One thousand divided by six is one hundred sixty-six, with four left over.

Box two: odd multiples of three. The cube test is free, but n must be a perfect square.

Square three, nine, fifteen, twenty-one and twenty-seven. The next one goes past one thousand. Five values!

Box three: even, but not a multiple of three. The square test is free, but n must be a perfect cube.

Take the cubes of two, four, eight and ten. We skip six, because it's a multiple of three. Four values!

Last box: odd, and not a multiple of three. Now n must be a square AND a cube.

So n is a sixth power itself: one, sixty-four or seven hundred twenty-nine. Only the number one fits this box.

One hundred sixty-six plus five plus four plus one makes one hundred seventy-six. The answer is D!

## Solution 2: Count the Copies

Here's a faster way: count prime copies. Eight has three twos, so eight to the eighth has twenty-four twos.

That's six equal piles of four twos. So eight to the eighth is sixteen to the sixth!

Ten has just one two, so ten to the tenth has only ten twos. That won't split into six equal piles.

Here's the rule. For each prime, its copies inside n, times n, must be a multiple of six.

Six is two times three. Whatever n doesn't bring, the copies must bring.

A multiple of six brings both. Nothing is missing, so all one hundred sixty-six work.

Is only the factor two missing? Then the copies come in pairs, so n is a square. Five values.

Is only the factor three missing? Then the copies come in threes, so n is a cube. Four values.

Are both missing? Only the number one works. The total is one hundred seventy-six again!

Which way to pick? Two tests is a neat trick for sixth powers. Counting copies works for ANY power.

## Common traps

Choice A, one hundred sixty-six, counts only the multiples of six. But eight to the eighth works too.

Choice B, one hundred seventy-one, misses the five odd squares, like nine.

Choice C, one hundred seventy-five, forgets n equals one. One to the first is one, and that's one to the sixth.

Choice E, one hundred eighty, is choice A plus the five squares and ALL nine leftover cubes, even twenty-seven.

But twenty-seven to the twenty-seventh has eighty-one threes. That's an odd count, so it isn't a square!

## Your turn: a variant

Your turn! Now n goes from one to one hundred.

For how many values of n is n to the n a perfect TENTH power?

Pause the video, and fill in your own four boxes!

*(Pause and try it: 5 s countdown)*

Ten is two times five. So we need a square AND a perfect fifth power.

The multiples of ten bring both factors. That's ten values.

Odd multiples of five must be squares. Up to one hundred, only twenty-five fits.

Other even numbers must be fifth powers. Only thirty-two fits, because it's two to the fifth.

The rest must be tenth powers, so only one fits. Ten plus three more makes thirteen!

## Recap

In a self-power, n plays two parts: it's the exponent, and it holds the prime copies.

So ask what the exponent already brings. The copies must bring whatever is missing!

Now go try the variant again without me!
