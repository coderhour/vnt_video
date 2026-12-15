# n! Divisible by 7³ but Not 7⁴? | AMC 8 Number Theory

## The question

Lucy's factorial needs exactly three sevens hiding inside. Guess first: how many n work?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: n factorial means one times two times three, all the way up to n.

For how many positive whole numbers n is n factorial divisible by seven cubed, but not by seven to the fourth?

Is it six, seven, eight, twenty-one, or twenty-seven?

Seven cubed is seven times seven times seven. So n factorial needs at least three sevens inside.

Not by seven to the fourth means no fourth seven. Exactly three sevens, no more.

We want how many values of n do this, not which one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the sevens arrive

Welcome back! Let's grow n factorial one number at a time, and watch for sevens.

One through six have no seven in them. Seven factorial picks up its first seven, from the seven itself.

Eight to thirteen add no seven. Then fourteen is two times seven: that's the second seven.

Twenty-one is three times seven. Now we have three sevens!

So twenty-one factorial is the first one divisible by seven cubed.

Can a seven ever leave? No. Each step only multiplies by one more number.

Twenty-two up to twenty-seven add no seven. Each of those factorials still has exactly three.

Then twenty-eight is four times seven. The fourth seven arrives, and that's one too many.

From twenty-eight on, every factorial has at least four sevens.

Notice: n never had to reach three hundred forty-three. Three different multiples of seven did the job.

So n runs from twenty-one up to twenty-seven. Count both ends: twenty-seven minus twenty-one, plus one.

So the number of values of n is…

Seven!

Check: twenty-one, twenty-two, twenty-three, twenty-four, twenty-five, twenty-six, twenty-seven.

## Solution 2: the rounding-down count

Here's a faster way to count sevens in any factorial: divide n by seven, and round down.

Why? That counts the multiples of seven up to n, and each one brings a seven.

Forty-nine is seven times seven, so it brings two. For big n, add n over forty-nine, rounded down, too.

At forty-nine there'd already be seven plus one, eight sevens. So here n stays below forty-nine.

We need n over seven, rounded down, to be exactly three. That happens for n from twenty-one to twenty-seven.

When would you pick this one? For big factorials. One hundred factorial has fourteen plus two, sixteen sevens.

## Common traps

Choice C, eight, is what you get by including twenty-eight. But twenty-eight factorial has a fourth seven.

Choice A, six, is what you get by stopping the list at twenty-six.

That's also what you'd get if you took twenty-seven minus twenty-one and forgot to add one.

Choice D, twenty-one, is what you'd get if you answered with the smallest n that works.

Choice E, twenty-seven, is the biggest n that works. The question asks how many, not which one.

## Your turn: fives in a factorial

Your turn! For how many positive whole numbers n is n factorial divisible by five to the fourth,

but not by five to the fifth?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Fives in a factorial: the answer

Fives arrive at five, ten, fifteen and twenty. So twenty factorial is the first with four fives.

Twenty-one up to twenty-four add no five, so they still have exactly four.

Then twenty-five is five times five. It brings TWO fives at once, jumping straight to six.

So n runs from twenty to twenty-four. Twenty-four minus twenty, plus one, gives…

Five values!

Not seven this time: twenty-five closed the window early.

## Recap

The big idea: find where the count of your prime first reaches your level,

and where it next goes up.

Then count the values of n in that gap, and include both ends.

Pick your favorite factorial and count its sevens. Happy factoring!
