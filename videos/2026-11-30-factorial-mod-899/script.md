# 25! ÷ 899: What's the Remainder? | AMC 10 Number Theory

## The question

Guess first! Divide twenty-five factorial by eight hundred ninety-nine.

Is the remainder bigger or smaller than four hundred fifty?

What is the remainder when twenty-five factorial is divided by eight hundred ninety-nine?

Twenty-five factorial means one times two times three, all the way up to twenty-five.

The choices: two hundred fifty-six, two hundred sixty-one, four hundred eleven, six hundred thirty-eight, and six hundred forty-three.

Hi, I'm Vantee.

We want what's left over after removing as many eight hundred ninety-nines as possible.

And we'll find it without ever computing that twenty-six digit number.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Step 1: split 899

Welcome back! First, a closer look at eight hundred ninety-nine.

It's nine hundred minus one: thirty squared minus one squared.

Difference of squares! That's twenty-nine times thirty-one.

Both are primes bigger than twenty-five, so neither one divides twenty-five factorial.

Plan: find the remainder by twenty-nine, then by thirty-one, then glue them together.

## Wilson's theorem

Here's a beautiful fact, Wilson's theorem. Take a prime p, and multiply one up to p minus one.

The product always lands one below a multiple of p. We say it acts like negative one.

Check with seven: six factorial is seven hundred twenty.

That's one below seven hundred twenty-one, which is seven times one hundred three.

Why? Pair up partners: two times four is eight, three times five is fifteen.

Each pair leaves remainder one, so it changes nothing. One times six is left, one below seven.

The same pairing trick works for every prime.

## Remainder by 29

Wilson's theorem for twenty-nine says twenty-eight factorial acts like negative one.

And twenty-eight factorial is twenty-five factorial times twenty-six, twenty-seven and twenty-eight.

Twenty-six is three below twenty-nine, so it acts like negative three.

Likewise, twenty-seven and twenty-eight act like negative two and negative one. Together, the product is negative six.

So negative six times twenty-five factorial acts like negative one. Flip both signs.

Six times twenty-five factorial leaves remainder one. Which number times six does that?

Six times five is thirty, one more than twenty-nine. So the remainder by twenty-nine is five!

## Remainder by 31

Now thirty-one. Wilson says thirty factorial acts like negative one.

The extra factors, twenty-six through thirty, act like negative five through negative one.

Five negatives make a negative: the product acts like negative one hundred twenty.

One hundred twenty-four is four times thirty-one, so negative one hundred twenty acts like four.

So four times twenty-five factorial acts like negative one, or thirty, or sixty-one, or ninety-two.

Ninety-two is four times twenty-three. So the remainder by thirty-one is twenty-three!

## Solution 1: build the number

Now glue them together. We need a number leaving five by twenty-nine, and twenty-three by thirty-one.

Leaving five by twenty-nine means it's twenty-nine times some k, plus five.

Against thirty-one, twenty-nine acts like negative two. So the number acts like five minus two k.

Five minus two k must act like twenty-three. So two k acts like negative eighteen.

Halve both sides: k acts like negative nine. Add thirty-one, and k is twenty-two.

Twenty-nine times twenty-two is six hundred thirty-eight. Plus five is six hundred forty-three!

Check: six hundred forty-three minus twenty-three is six hundred twenty, which is twenty times thirty-one.

And six hundred forty-three is bigger than four hundred fifty. How was your guess?

## Solution 2: test the choices

With answer choices, there's a faster finish: test each one against five and twenty-three.

Two hundred sixty-one and six hundred thirty-eight are multiples of twenty-nine. They leave zero. Out!

Two hundred fifty-six leaves twenty-four by twenty-nine, not five. Out!

Four hundred eleven leaves five by twenty-nine, but eight by thirty-one. So it's out!

Only six hundred forty-three passes both tests. Pick this finish whenever choices are given.

## Common traps

Choice A, two hundred fifty-six, is what you'd get if you dropped the minus signs in both steps.

Choice B, two hundred sixty-one, is nine times twenty-nine. Then twenty-five factorial would be a multiple of twenty-nine too, and it isn't.

Choice C, four hundred eleven, is what you'd get with one sign slip: eight by thirty-one, not twenty-three.

Choice D, six hundred thirty-eight, is twenty-nine times twenty-two. That's what you'd get if you forgot the plus five.

## Your turn: a variant

Your turn! Find the remainder when fifteen factorial is divided by three hundred twenty-three.

Hint: three hundred twenty-three is eighteen squared minus one.

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Three hundred twenty-three is seventeen times nineteen.

By seventeen: sixteen factorial and sixteen both act like negative one. So fifteen factorial leaves one.

By nineteen: sixteen, seventeen, eighteen act like negative six. So fifteen factorial leaves sixteen.

Seventeen times two, plus one, is thirty-five, and it leaves sixteen by nineteen. The answer is thirty-five!

## Recap

Big idea: split the divisor into primes, use Wilson's theorem on each, then glue the remainders.

Now go try the variant again without me!
