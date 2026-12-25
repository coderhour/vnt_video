# n and n+12: When Is the LCM Small? | AMC 10 Number Theory

## The question

Which pair has the bigger least common multiple: seven and nineteen, or eight and twenty?

Guess now!

Here's the question. n is a positive integer, and it's at most one hundred.

When is the least common multiple of n and n plus twelve less than a third of their product?

How many values of n make that true?

Choice A: twenty-five. B: thirty-two. C: thirty-three. D: forty-one. E: fifty.

Hi, I'm Vantee.

Take n equals twelve. The pair is twelve and twenty-four, and their least common multiple is twenty-four.

Their product is two hundred eighty-eight, and a third of that is ninety-six.

Twenty-four is less than ninety-six, so twelve counts. How many others do?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: from LCM to GCD

Welcome back! Eight is four times two, and twenty is four times five.

Multiply them, and the shared four gets used twice. That's one hundred sixty.

The least common multiple, or LCM, needs that four only once. So divide by four: forty.

That four is the greatest common divisor, the GCD. The LCM is always the product divided by the GCD.

Seven and nineteen share only one, so their LCM is the whole product: one hundred thirty-three.

The smaller numbers win our guessing game!

Now test any n. The product over the GCD must be less than the product over three.

The tops match, so the smaller fraction has the bigger bottom. The GCD must be more than three.

## Solution 1: use the gap

What can n and n plus twelve share? Say a number divides both of them.

Then it also divides the gap between them. And that gap is always twelve!

It works backwards too. Whatever divides n and twelve also divides n plus twelve.

So our GCD is just the GCD of n and twelve.

It must divide twelve: one, two, three, four, six or twelve. More than three leaves four, six and twelve.

## Solution 1: count in rows of 12

Let's check n from one to twelve. Which ones share more than three with twelve?

Four shares four, six shares six, eight shares four, and twelve shares twelve.

The other eight numbers share only one, two or three. They fail.

Add twelve to n, and it still shares the same amount with twelve. So every row repeats the pattern.

Eight full rows reach ninety-six. Eight times four is thirty-two.

Four numbers are left over. Only one hundred lands in a winning column, right under the four.

Thirty-two plus one is thirty-three. Choice C!

## Solution 2: multiples of 4 or 6

Here's a faster count. A GCD of four, six or twelve means n is a multiple of four or six.

And every multiple of four or six passes, because four and six both divide twelve.

Up to one hundred, there are twenty-five multiples of four, and sixteen multiples of six.

Some numbers are on both lists: the multiples of twelve. There are eight, and we counted them twice.

Twenty-five plus sixteen, minus eight, is thirty-three again!

Use rows to see the pattern. Use the two lists when you want speed.

## Common traps

Choice A: twenty-five. That counts only multiples of four. But six passes too: six and eighteen share six.

Choice B: thirty-two. That stops at ninety-six and forgets one hundred.

Choice D: forty-one. That's twenty-five plus sixteen, with the multiples of twelve counted twice.

Choice E: fifty. That's what you'd get if a GCD of exactly three passed as well.

Now try n equals three. The LCM is fifteen, and a third of forty-five is fifteen. Equal, not less!

Careful! Counting multiples of three also gives thirty-three, but that's luck. Three fails, and four passes.

## Your turn: a variant

Your turn! Change n plus twelve to n plus eighteen.

Now how many n, up to one hundred, make the LCM less than a third of the product?

Pause the video, and start with the gap!

*(Pause and try it: 5 s countdown)*

The gap is eighteen, so the GCD divides eighteen. More than three leaves six, nine and eighteen.

So n is a multiple of six or nine. That's sixteen multiples of six, and eleven multiples of nine.

The numbers on both lists are the multiples of eighteen. There are five, up to ninety.

Sixteen plus eleven, minus five, is twenty-two!

## Recap

The LCM is the product divided by the GCD, and the GCD always divides the gap.

So a question about huge multiples becomes a short list of divisors.

You have got this!
