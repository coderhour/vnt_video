# Right Triangles With Perimeter 840 | AMC 10-Style Level 5

## The question

Perimeter eight hundred forty or eight hundred forty-one: which fits more whole-number right triangles?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: how many right triangles with whole-number sides have perimeter eight hundred forty?

The choices: one, seven, eight, nine, or sixteen.

So we want whole numbers a, b and c that add up to eight hundred forty,

with a squared plus b squared equal to c squared.

Congruent triangles count once: swapping the two legs gives the same triangle.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Euclid's recipe

Welcome back! Start with a triangle you know: three, four, five. Its perimeter is twelve.

Eight hundred forty divided by twelve is seventy.

Scale it up seventy times: two hundred ten, two hundred eighty, three hundred fifty. That's one!

In fact, every whole-number right triangle is a basic one, scaled up by some whole number k.

Basic means its three sides share no common factor.

To list every basic triangle, there's a famous recipe from Euclid.

Pick two whole numbers, m bigger than n.

The legs are m squared minus n squared, and two m n. The long side is m squared plus n squared.

Test it with m two, n one: four minus one is three, two times two is four, four plus one is five.

For a basic triangle, m and n share no factor, and one is even, the other odd.

Break that rule, and you get repeats. m three, n one gives six, eight, ten: three, four, five doubled.

Now add up the three sides. The n squared terms cancel.

The perimeter is two times m squared, plus two times m times n. That equals two, times m, times m plus n.

Scaling by k keeps that factor of two, so the perimeter is always even.

Eight hundred forty-one is odd, so it gets zero triangles! Eight hundred forty wins.

So k times m times m plus n must equal half of eight hundred forty: four hundred twenty.

Let t equal m plus n. Since n is less than m, t is bigger than m but less than twice m.

One of m and n is odd, the other even, so t is odd. And t shares no factor with m.

m times t divides four hundred twenty, so m does too. And m squared is under that, so m is at most twenty.

Let's make a list. m two: t is three, and two times three is six, which divides four hundred twenty.

Next, m equals three: t is five. Then m equals four: t can be five or seven.

For m equals five, t is seven. Nine fails: forty-five doesn't divide four hundred twenty.

m six: t seven works; nine and eleven don't. m seven: nine, eleven and thirteen all fail.

After that, only m fourteen with t fifteen, and m twenty with t twenty-one, work.

Each pair is one triangle. Take m equals fourteen and n equals one.

That gives twenty-eight, one hundred ninety-five, one hundred ninety-seven.

Here k is two, so double it: fifty-six, three hundred ninety, three hundred ninety-four.

We found eight pairs, so the answer is eight triangles!

## Solution 2: factor pairs

No recipe this time. The long side c is eight hundred forty minus a minus b.

Square it and set it equal to a squared plus b squared. The a squared and b squared cancel.

What's left tidies into a product of two factors:

eight hundred forty minus a, times eight hundred forty minus b,

equals eight hundred forty squared, over two.

That's three hundred fifty-two thousand, eight hundred.

Any side of a triangle is less than half its perimeter, so a and b are under four hundred twenty.

So both factors sit between four hundred twenty and eight hundred forty.

Hunt for factor pairs of that number inside the window. There are exactly eight.

Take five hundred sixty and six hundred thirty: the legs are two hundred eighty and two hundred ten.

That's our three, four, five triangle, scaled up seventy times. Eight pairs, eight triangles!

When would you pick this one? When you forget the recipe. It's slower, but needs only factor pairs.

## Common traps

Choice A, one, counts only basic triangles.

Here that's just forty, three hundred ninety-nine, four hundred one.

Choice B, seven, is what you'd get if your list stops early and misses that giant one.

Choice D, nine, is what you'd get if a repeat sneaks in.

Like m equals three and n equals one: that's three, four, five again.

Choice E, sixteen, counts each triangle twice, once for each order of the legs.

## Your turn: a variant

Your turn! How many right triangles with whole-number sides have perimeter one hundred twenty?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Cut it in half: k times m times t equals sixty, so m is at most seven.

Only three pairs work: m two, t three; m three, t five; and m four, t five.

That's thirty, forty, fifty; twenty, forty-eight, fifty-two; and twenty-four, forty-five, fifty-one.

The answer is three!

## Recap

Every whole-number right triangle is a basic one, scaled up.

So turn the perimeter into k times m times m plus n, and hunt through the divisors.

Keep exploring, and I'll see you next time!
