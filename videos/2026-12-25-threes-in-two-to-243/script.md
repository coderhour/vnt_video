# How Many 3s Hide in 2²⁴³ + 1? | AMC 10 Number Theory

## The question

This number has seventy-four digits.

How many times in a row can you divide it by three? Guess now!

Here's the AMC 10-style question. What is the largest integer k

for which three to the k divides two to the power of two hundred forty-three, plus one?

The choices are one, two, five, six, and ten.

Hi, I'm Vantee.

Three to the k means k threes multiplied together. So k counts the threes hiding in our number.

For example, eighteen is two times three times three. It holds two threes, so its k is two.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: climb by cubing

Welcome back! The number is huge, so let's start small and look for a pattern.

Two to the first power, plus one, is three. That holds one three.

Now triple the exponent. Two to the third, plus one, is nine. That holds two threes!

Triple it again. Two to the ninth, plus one, is five hundred thirteen.

That's twenty-seven times nineteen, and nineteen has no three in it. So it holds three threes!

One, two, three. Will every tripling add one more three? A pattern isn't a proof, so let's find out why.

Tripling the exponent means cubing the power. Two to the ninth is two to the third, cubed.

So call our power of two x. Each step goes from x plus one to x cubed plus one.

Here's a rule for factoring it: x plus one, times x squared minus x plus one.

Multiply it out. The middle terms cancel, and only x cubed plus one is left.

The first part, x plus one, keeps all the threes we had. Any new ones must come from the second part.

So how many threes are in the second part? Let's rewrite it as x plus one, squared, minus three x.

It's the same thing: the square gives plus two x, and taking away three x leaves minus x.

On our ladder, x plus one always has a three in it. So its square has at least TWO threes.

But three x has exactly ONE three, because x is a power of two.

So three divides both pieces, but nine divides only the square. Their difference has exactly one three!

Test it with x equals eight. Eighty-one minus twenty-four is fifty-seven, and that's three times nineteen.

Now we can climb. The bottom of the ladder is exponent one, and it holds one three.

Keep tripling: three, nine, twenty-seven, eighty-one, two hundred forty-three. That's five steps.

Each step adds exactly one three. So that's one to start, plus five more.

One plus five is six. The answer is choice D: six!

## Solution 2: nine minus one

Here's another way. Two hundred forty-three is three times eighty-one.

So our power of two is eight to the eighty-first. And eight is nine minus one!

Picture eighty-one brackets multiplied together, and each one holds nine minus one.

To multiply them out, pick the nine or the minus one from each bracket. Do that in every possible way, and add.

Pick no nines at all. Eighty-one minus ones multiply to minus one, and that cancels our plus one!

Pick exactly one nine. It can come from any of eighty-one brackets, and the other eighty minus ones make one.

Eighty-one times nine is seven hundred twenty-nine. That's exactly six threes multiplied together!

Pick two nines. There are eighty-one times eighty, over two, pairs of brackets. That's eighty-one times forty.

Eighty-one holds four threes, and the two nines bring four more. That's eight threes.

Pick exactly three nines. That can happen in twenty-seven times three thousand one hundred sixty ways.

Three threes there, and six from the nines: nine in all. Four or more nines hold at least eight by themselves.

Every other piece holds at least eight threes. Three to the seventh divides them all, but not seven hundred twenty-nine.

So the total holds six threes and no more. It's choice D, six, again!

Climb when the exponent is a power of three. This way handles any odd multiple of three, like forty-five.

## Common traps

Choice A, one, is what you'd get if you checked that three divides it, and stopped there.

Choice B, two, is what you'd get if you saw that nine divides it, and stopped there. Keep dividing!

Choice C, five, counts the five steps but forgets the start. Two plus one is already a three!

Choice E, ten, is what you'd get if each of the five steps added two threes. But each step adds just one.

## Your turn: a variant

Your turn! What is the largest integer k

for which three to the k divides seventeen to the twenty-seventh, plus one?

Pause here, and climb your own ladder! Watch the bottom step.

*(Pause and try it: 5 s countdown)*

Start at the bottom. Seventeen plus one is eighteen, and that holds TWO threes.

Does our rule still work? Yes! Eighteen has a three in it, and seventeen doesn't.

So each tripling adds exactly one three. From exponent one: three, nine, twenty-seven. Three steps.

Two to start, plus three more. The answer is five!

Four is what you'd get if you started with one three, so always check the bottom.

## Recap

If three divides x plus one, then going up to x cubed plus one adds exactly one more three.

So count the threes at the bottom, then count the steps.

You have got this!
