# 27! ÷ 31 With No Calculator? | AMC 10 Number Theory

## The question

Twenty-seven factorial has twenty-nine digits. Want to divide it by thirty-one?

We'll find the remainder without multiplying it all out.

What is the remainder when twenty-seven factorial is divided by thirty-one?

Twenty-seven factorial means one times two times three, all the way up to twenty-seven.

The choices: one, five, fifteen, twenty-six, and thirty.

Hi, I'm Vantee.

We want what's left over after removing as many thirty-ones as possible.

Thirty-one is prime, and none of our factors is a multiple of it. So something is left over.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Wilson's theorem

Welcome back! Prime numbers hide a shortcut for giant products.

Here's a beautiful fact, Wilson's theorem. Take a prime p, and multiply one up to p minus one.

The product always lands one below a multiple of p. We say it acts like negative one.

Check with seven: six factorial is seven hundred twenty.

That's one below seven hundred twenty-one, which is seven times one hundred three.

Why? Pair up partners: two times four is eight, three times five is fifteen.

Each pair leaves remainder one, so it changes nothing. One times six is left, one below seven.

The same pairing trick works for every prime.

## Solution 1: back up from 30!

Our prime is thirty-one. So Wilson says thirty factorial acts like negative one.

And thirty factorial is twenty-seven factorial times twenty-eight, twenty-nine and thirty.

Twenty-eight is three below thirty-one, so it acts like negative three.

Likewise, twenty-nine and thirty act like negative two and negative one.

Three negatives make a negative: the product acts like negative six.

So negative six times twenty-seven factorial acts like negative one. Flip both signs.

Six times twenty-seven factorial leaves remainder one.

Call our remainder r. Then six times r leaves remainder one too.

A remainder is at most thirty, so six times r is at most one hundred eighty.

Start at one and add thirty-ones: thirty-two, sixty-three, ninety-four, one hundred twenty-five, one hundred fifty-six.

Which of those is a multiple of six? Only one hundred fifty-six.

One hundred fifty-six is six times twenty-six. That's choice D!

## Solution 2: who lost a partner?

Here's another way: let's hunt for partners by thirty-one.

In thirty factorial, every number has a partner except one and thirty.

But twenty-seven factorial stops early. So who lost a partner?

Twenty-eight acts like negative three. Times ten, that's negative thirty, which acts like one.

So ten was the partner of twenty-eight, and now ten is alone.

Twenty-nine acts like negative two. Times fifteen, that's negative thirty again. So fifteen is alone too.

All the other pairs leave one, so cross them out. We keep one, ten and fifteen.

Ten times fifteen is one hundred fifty. Take away four thirty-ones, one hundred twenty-four.

That leaves twenty-six again!

When would you pick this one? When only a few numbers are missing below the prime.

## Common traps

Now the traps. Three wrong choices are the right remainders for the WRONG factorials.

Choice E, thirty, belongs to thirty factorial. That's Wilson's negative one, with nothing removed.

Choice A, one, belongs to twenty-nine factorial. Only the thirty was removed.

Choice C, fifteen, belongs to twenty-eight factorial. The twenty-eight is still inside.

Choice B, five, is what you'd get from a sign slip. The answer acts like negative five, not five.

Check it: six times five is thirty. That acts like negative one, but we need one.

## Your turn: a variant

Your turn! Find the remainder when twenty factorial is divided by twenty-three.

Hint: twenty-three is prime. Which factors are missing this time?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Wilson says twenty-two factorial acts like negative one.

The extra factors, twenty-one and twenty-two, act like negative two and negative one.

Two negatives make a positive: their product acts like two.

So two times twenty factorial acts like negative one. That means it leaves twenty-two.

Twice our remainder is at most forty-four, so it must be exactly twenty-two.

Half of twenty-two is eleven. The remainder is eleven!

## Recap

Big idea: for a prime p, the product of one up to p minus one acts like negative one.

Then undo the extra factors, using their small negative twins.

Keep exploring!
