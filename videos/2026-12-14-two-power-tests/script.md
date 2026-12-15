# Two Power Tests, One n | AMC 8-Style Level 5

## The question

Paz checks two to the hundredth, minus one, by seven, all in her head.

Hi, I'm Vantee.

Here's today's AMC 8-style question. Take each whole number n from one to one hundred.

Two to the n, minus one, must be a multiple of seven.

And three to the n, minus one, must be a multiple of eleven.

For how many n do both happen? Three, six, seven, twenty, or thirty-three?

Both rules at once. And the numbers get huge: two to the hundredth has thirty-one digits!

Good news: we only care what's left over after dividing. That's the remainder.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the remainders

Welcome back! Let's make a table. Two, four, eight, sixteen: divide each by seven, keep the remainder.

Two leaves two. Four leaves four. Eight leaves one, because eight is seven plus one.

Here's the trick: for the next remainder, double the last one and take out the sevens.

One doubles to two, two to four, four to eight, which leaves one again. The loop is two, four, one.

Two to the n, minus one, is a multiple of seven exactly when the remainder is one.

That's n equals three, six, nine: every multiple of three, and nothing else.

Now check one hundred. Ninety-nine is a multiple of three, so it leaves one.

One more step to one hundred, and the loop lands on two. Not a multiple!

Now eleven. Powers of three: three, nine, twenty-seven, and so on. Keep only the remainder.

Three leaves three. Nine leaves nine. Nine times three is twenty-seven, which leaves five.

Five times three is fifteen, which leaves four. Four times three is twelve, which leaves one!

So this loop is five long: three, nine, five, four, one.

Three to the n, minus one, is a multiple of eleven exactly when n is a multiple of five.

We need n to be a multiple of three and a multiple of five, both at once.

Three and five share no factor except one, so n is a multiple of three times five, fifteen.

Fifteen, thirty, forty-five, sixty, seventy-five, ninety. The next, one hundred five, is too big.

Count the list. The number of values is…

Six!

## Solution 2: the pair clock

Here's another way: track both remainders together, as a pair, one step at a time.

At n equals one, the pair is two and three. At n equals two, it's four and nine.

Keep stepping. The seven side repeats every three steps, the eleven side every five.

The first time both read one is n equals fifteen. That's the first n that works.

After that, both loops restart together, so a match comes every fifteen steps.

When would you pick this one? When the loops are short and you want to see the match yourself.

## Common traps

Thirty-three comes from the seven rule alone: thirty-three multiples of three up to one hundred.

Twenty comes from the eleven rule alone: twenty multiples of five. But we need both rules.

Seven is what you'd get if you counted zero as a multiple of fifteen. But n starts at one.

Three is what you'd get if you thought the loops were six and ten long, one less than seven and eleven.

That gives multiples of thirty: only three of them. But the real loops are shorter, three and five.

## Your turn: five and thirteen

Your turn! From one to one hundred, two to the n, minus one, must be a multiple of five.

And three to the n, minus one, must be a multiple of thirteen. How many n work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five and thirteen: the answer

Double and take out fives: two, four, eight leaves three, six leaves one. Four long.

Triple and take out thirteens: three, nine, then twenty-seven leaves one. That loop is three long.

So n is a multiple of four and of three: a multiple of twelve, from twelve up to ninety-six.

So the number of values is…

Eight!

## Recap

Remember this: divide the powers, and the remainders come back around. Measure each loop.

When two rules must both hold, n must fit both loops: use the least common multiple.

Pick a number tonight and watch its powers loop. Until next time, keep looping!
