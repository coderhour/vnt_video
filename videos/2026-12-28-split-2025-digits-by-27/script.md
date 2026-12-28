# Cut 2025 in Two, Digits by 27 | AMC 10-Style Level 5

## The question

Both pairs make two thousand twenty-five. Whose digits add up to more?

Guess now, before we start!

Hi, I'm Vantee.

Today's AMC 10-style question: take a whole number n from one to two thousand twenty-four.

Add its digit sum to the digit sum of two thousand twenty-five minus n.

For how many n is that total divisible by twenty-seven?

Is it six hundred ninety-four, eight hundred forty, nine hundred eighty-four, one thousand one hundred four, or one thousand six hundred twenty-four?

Split two thousand twenty-five into n and its partner. All their digits must add to a multiple of twenty-seven.

Thirty and one thousand nine hundred ninety-five work: three plus twenty-four is twenty-seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the carries

Welcome back! One thousand plus one thousand twenty-five: the digits add up to nine.

Nine hundred ninety-nine plus one thousand twenty-six: the digits add up to thirty-six!

Same total, so why the jump? Add in columns. Nine plus six is fifteen: write five, carry one.

A ten became a one, so the digit total dropped by nine. Every carry costs exactly nine.

This pair has three carries. Nine plus three nines makes thirty-six.

So for every split, the two digit sums add to nine, plus nine for each carry.

Only three columns can carry. A carry out of the thousands would make a fifth digit.

Zero to three carries give totals of nine, eighteen, twenty-seven and thirty-six.

Only twenty-seven is a multiple of twenty-seven. So we need exactly two carries!

Each column must end in the matching digit of two thousand twenty-five.

Ones make five or fifteen. Tens make two or twelve, counting a carry in.

Hundreds make zero or ten. Thousands make exactly two.

There are three ways to pick two columns. Case one: carries out of the ones and the tens only.

But the carry from the tens lands in the hundreds, so the hundreds can't make zero.

They must make ten, and that's a third carry. Impossible!

Case two: carries out of the tens and the hundreds only.

From the ones up, the digit pairs add to five, twelve, nine and one.

Ones add to five, so n's ones digit is zero to five: six ways. Its partner's digit is then fixed.

Tens add to twelve, so n's tens digit is three to nine: seven ways.

Hundreds add to nine, and the carry makes ten. Any digit from zero to nine works: ten ways.

Thousands add to one: two ways. Six times seven times ten times two is eight hundred forty.

Case three: carries out of the ones and the hundreds only. The pairs add to fifteen, one, ten and one.

Ones add to fifteen, so six to nine: four ways. Tens add to one, so zero or one: two ways.

Hundreds add to ten, so one to nine: nine ways. Thousands add to one: two ways.

Four times two times nine times two is one hundred forty-four.

Eight hundred forty plus one hundred forty-four is nine hundred eighty-four. The answer is C!

## Solution 2: take away the rest

Here's a second view: count the splits we don't want, then take them away.

Let n go from zero to two thousand twenty-five. That's two thousand twenty-six splits.

No carries: six times three times one times three, fifty-four. That includes n zero and n two thousand twenty-five.

One carry, out of the ones: four times two times one times three, twenty-four.

One carry, out of the hundreds: six times three times nine times two, three hundred twenty-four.

A carry out of the tens only is impossible: the hundreds would have to carry too.

Three carries: four times eight times ten times two, six hundred forty.

Take them all away, and nine hundred eighty-four are left. Use this to double-check a case count.

## Common traps

Choice A, six hundred ninety-four, is what you'd get if you forget the nine you start with.

Then zero or three carries look right: fifty-four plus six hundred forty.

Choice B, eight hundred forty, is case two alone. It misses the one hundred forty-four from case three.

Choice D, one thousand one hundred four, is what you'd get if you split two thousand two hundred five by mistake.

Choice E, one thousand six hundred twenty-four, lets thirty-six in too. But thirty-six isn't a multiple of twenty-seven!

## Your turn: a variant

Your turn! Same question with three hundred twenty-four, and n from one to three hundred twenty-three.

Pause the video, then find the carries!

*(Pause and try it: 5 s countdown)*

Welcome back! Three plus two plus four is nine, so once again we need exactly two carries.

Only the ones and the tens can carry, so both must. The pairs add to fourteen, eleven and two.

Ones add to fourteen: five ways. Tens add to eleven: eight ways. Hundreds add to two: three ways.

Five times eight times three is one hundred twenty.

## Recap

Remember: every carry costs nine from the digit total.

So a digit sum puzzle became a carry puzzle. Then we counted digit pairs, column by column.

Keep that pencil moving!
