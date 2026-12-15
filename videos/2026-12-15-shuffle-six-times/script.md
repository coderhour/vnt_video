# One Shuffle, Six Times: Who Returns? | AMC 10-Style Level 5

## The question

Which numbers would you expect back in place after Ivor's shuffle runs six times?

Hi, I'm Vantee.

In this AMC 10-style question, sigma is a random rearrangement of the numbers one to five.

It sends each x to sigma of x. All one hundred twenty rearrangements are equally likely.

Sigma to the sixth of x means applying sigma to x six times in a row.

What is the expected number of values of x with sigma to the sixth of x equal to x?

Choice A: two. Choice B: three. Choice C: four. Choice D: five. Choice E: six.

Draw an arrow from each number to where sigma sends it. The arrows always close into loops.

We count the numbers that are back after six steps, then average over all one hundred twenty.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Six steps around a loop

Welcome back! Let's walk a token six steps around loops of every size.

A loop of one never moves. A loop of two is back every two steps, so after six too.

A loop of three: two full laps in six steps. Back again!

A loop of four: one lap, plus two steps. A loop of five: one lap, plus one step. Not back!

So x returns exactly when the size of its loop divides six.

A loop of six would work too, but five numbers can't make one.

## Solution 1: sort all 120 shuffles

Now let's sort all one hundred twenty rearrangements by their loops.

Only two kinds have a loop that fails: a loop of five, or a loop of four.

A loop of five: start at one, then order the other four.

Four times three times two times one: twenty-four.

A loop of four plus one: pick the lone number, five ways.

The loop starts at its smallest number. Order the other three: three times two times one, six.

Five single numbers times six loops is thirty, and only the single number returns.

In the twenty-four loops of five, nobody does.

So twenty-four plus thirty, fifty-four rearrangements, have a loop that fails.

That leaves one hundred twenty minus fifty-four: sixty-six, where all five numbers return.

Total returners: sixty-six times five, plus thirty times one. Three hundred sixty.

Share them over one hundred twenty rearrangements. The expected number is…

Three!

That's choice B. Counting the shuffles that fail was faster than counting the ones that work.

## Solution 2: each loop size adds one

Here's a slicker way. Let's find how many loops of each size we get, on average.

Loops of one: each of five numbers stays put with chance one over five. One loop on average.

Loops of two: five times four over two, ten pairs.

A pair swaps when each points at the other: one over five, then one over four.

That's one over twenty for each pair.

Ten times one over twenty is one over two. Two numbers per loop: one number on average.

Loops of three: ten groups, one for each pair left out. Two ways around: twenty loops.

Each needs three hits in a row: one over five, one over four, one over three. One over sixty.

Twenty times one over sixty is one over three, and each holds three numbers. One number again!

For any size that fits, loops times chance comes out to one over the size. One number each!

So add one for each size that divides six: one, plus one, plus one. Same answer!

When would you pick this one? When only some loop sizes count, and each one adds one.

## Common traps

Choice A, two, leaves out the loops of three. They're back after two laps!

Choice C, four, adds one more for a loop of six. Five numbers can't make one.

Choice D, five, is what you'd get if every number returned. Loops of four and five don't.

Choice E, six, is what you'd get if you added the sizes one, two and three, not one each.

## Your turn: 1 to 7, twelve times

Your turn! Now sigma is a random rearrangement of the numbers one to seven.

What's the expected number of x with sigma to the twelfth of x equal to x?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 1 to 7: the answer

Twelve steps bring x back when its loop size divides twelve.

Up to seven, those sizes are one, two, three, four and six. No loop of twelve fits.

Each size adds one, so the expected number is…

Five!

## Recap

Remember: x returns when its loop size divides the steps, and each possible loop size adds one.

Next time you shuffle a playlist, ask which songs land back in place. Stay curious!
