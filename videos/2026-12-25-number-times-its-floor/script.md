# Can x Times Its Floor Hit 1 to 100? | AMC 10 Floor Function

## The question

Round x down, then multiply by x.

Can we hit more than sixty of the first hundred numbers? Guess now!

For how many integers N from one to one hundred can x times the floor of x equal N, for a real x?

The floor of x is the greatest integer less than or equal to x.

Hi, I'm Vantee.

Let's try x equals two and a half. Its floor is two.

Two and a half times two is five. So N equals five works!

Our job: count every N from one to one hundred that some real x can hit.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort by the floor

Let's sort by the floor. Say the floor is three. Then x goes from three up to just below four.

Three times three is nine. Just below four, times three, is just below twelve.

So we can hit nine, ten and eleven. For each one, x is that number divided by three.

That's three numbers, starting at three squared. Floor two gives two numbers: four and five.

The pattern goes on. Floor one gives one number, and floor nine gives nine numbers.

One up to nine adds to forty-five. Floor ten starts at one hundred, so it adds just one more.

Floor zero only makes zero. So positive x hits forty-six numbers.

Are we done? Not yet! x can be negative too.

Careful: floors go down. The floor of negative two and a half is negative three.

So for floor negative three, x goes from negative three up to just below negative two.

Negative three times negative three is nine. Two negatives make a positive!

As x climbs toward negative two, the product falls toward six, but it never gets there.

So we hit seven, eight and nine. That's three numbers, ending at three squared.

Floor negative one gives one number. Floor negative ten gives ten, ending at one hundred.

One up to ten adds to fifty-five. So negative x hits fifty-five numbers.

What about floors past ten? Eleven starts at one hundred twenty-one.

And negative eleven stays above one hundred ten. Both are too big.

Now put both lists together. Floor negative three ends at nine, and floor three starts at nine.

So nine is on both lists. The same happens at every square, and nowhere else.

There are ten squares up to one hundred, and each one got counted twice.

Forty-six plus fifty-five, minus ten. The answer is D, ninety-one.

## Solution 2: Spot the gaps

Here's another way. Let's graph x times its floor. Each slanted piece has its own floor.

A filled dot is a height we hit. An open dot is a height that piece never reaches.

On the right, the floor two piece starts at four and stops just short of six.

On the left, the floor negative three piece starts at nine and drops to just above six.

Two open dots, at the same height! So six is missed on both sides.

Why do they match? The right piece heads for three times two.

The left piece heads for negative two times negative three. Both are six!

The right piece covers four up to six. The left covers six up to nine. Only six itself is missed.

So between each square and the next, we miss one number: two neighbors multiplied.

One times two is two. Two times three is six. Keep going, up to nine times ten, ninety.

Ten times eleven is one hundred ten, which is too big. So there are nine gaps.

One hundred minus nine is ninety-one again!

When would you pick this one? When almost everything works, count what doesn't.

## Common traps

Now the traps. Choice A, forty-six, uses only positive x.

Choice B, fifty-five, counts only the negative values of x. Real numbers include both!

Choice C, ninety, is what you'd get if you took away ten gaps.

But the tenth gap is one hundred ten, and that's past one hundred.

Choice E, ninety-two, is what you'd get if you missed a gap, like ninety at the end.

And if you forget the shared squares, you get one hundred one. That's more than all the numbers!

## Your turn: a variant

Your turn! Same equation, but now N goes from one to two hundred. How many N work?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Let's count the gaps again: one times two, two times three, and so on.

Thirteen times fourteen is one hundred eighty-two. That one still fits.

Fourteen times fifteen is two hundred ten. Too big! So there are thirteen gaps.

Two hundred minus thirteen is one hundred eighty-seven!

## Recap

When an equation has a floor, fix the floor first. Then see which numbers x can reach.

And check negative x separately, because floors go down.

You have got this! See you next time!
