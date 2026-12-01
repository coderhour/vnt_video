# When Is n to the n Plus 1 a Multiple of 13? | AMC 10-Style Level 5

## The question

Thirteen goes into one hundred fifty-six twelve times. So is the answer twelve? Take a guess!

For how many integers n from one to one hundred fifty-six is n to the n, plus one, divisible by thirteen?

Choice A: nine. B: twelve. C: sixteen. D: twenty. E: forty.

Hi, I'm Vantee.

We need n to the n to leave remainder twelve when divided by thirteen.

Then adding one makes it a multiple of thirteen.

One hundred fifty-six giant powers is too many to check. Let's find a pattern!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a 12-by-12 table

Welcome back! Strategy one: keep only remainders.

In n to the n, the base only matters through its remainder by thirteen.

If n is a multiple of thirteen, so is n to the n. Adding one leaves remainder one. No good.

Now the exponent. Let's take powers of two and keep only the remainders.

Two, four, eight, then sixteen leaves three. Then six, twelve, eleven, nine.

Then five, ten, seven, and one! Back to the start after twelve steps.

Now fill in every base from one to twelve, for powers one to twelve.

Look at the last column: all ones! So every row repeats every twelve steps.

That means the exponent only matters through its remainder by twelve.

So n picks a row by its remainder by thirteen, and a column by its remainder by twelve.

Take n equals eighteen: remainder five by thirteen, and six by twelve. Row five, column six shows twelve. It works!

Could two numbers land in the same cell? Their gap would be a multiple of twelve and of thirteen.

That's a multiple of one hundred fifty-six. Too big a gap!

So the one hundred forty-four non-multiples of thirteen fill the one hundred forty-four cells, one each.

We just count the twelves in the table!

Twelve times twelve leaves one. So a twelve always sits exactly halfway around its cycle.

Row twelve: twelve, one, twelve, one. A cycle of two, so every odd column. Six cells!

Rows five and eight: a cycle of four, with twelve at power two. Columns two, six and ten. Three each.

Rows four and ten: a cycle of six, with twelve at power three. Columns three and nine. Two each.

Rows two, six, seven and eleven: the full cycle of twelve, with twelve only at power six. One each.

Rows one, three and nine have odd cycles: one, three, three. No halfway point, so no twelves.

Add them up: six, plus three plus three, plus two plus two, plus four ones.

That's twenty. The answer is D!

## Solution 2: the power-of-two clock

Strategy two: a clock trick. Look again at the powers of two.

They hit every remainder from one to twelve. So every base is two to some power k.

And twelve is two to the sixth: sixty-four leaves twelve.

Two to the k, raised to the m, is two to the k times m.

Powers of two repeat every twelve, like a clock. We need k times m to land on six o'clock.

If m is one, five, seven or eleven, steps of m visit every hour once. So exactly one base works.

If m is three or nine, the steps land on only four hours, three times each. Six is one: three bases.

If m is two or ten, the steps land on the six even hours, twice each. Two bases.

If m is six, every odd k lands on six o'clock. Six different base numbers work!

If m is four, eight or twelve, we only land on multiples of four. Six isn't one, so zero.

Four columns of one, two of three, two of two, and one of six. Four plus six plus four plus six.

Twenty again!

When would you pick this way? When one base's powers cover every remainder.

## Common traps

Choice B, twelve, is what you'd get if every column had exactly one base. Column six alone has six!

Choice A, nine, is what you'd get if you dropped columns four, eight and twelve, but still took one base per column.

Choice C, sixteen, is what you'd get if you missed the four rows with the full cycle of twelve.

Choice E, forty, is what you'd get if columns four, eight and twelve counted four, four and twelve. They're zero.

## Your turn: a variant

Your turn! Now n runs from one to forty-two, and we use seven.

How many n make n to the n, plus one, divisible by seven?

Pause the video, try it, and comment what you get!

*(Pause and try it: 5 s countdown)*

Forty-two is six times seven. So the table is six by six, and we count the sixes.

Row six: six, one, six, one. A cycle of two, so three cells.

Rows three and five: a cycle of six, with six at power three. One each.

Rows one, two and four have odd cycles. Nothing there.

Three plus one plus one: five numbers!

## Recap

Split n two ways: by the prime for the base, and by one less for the exponent.

Then count cells in the table. Minus one always sits halfway around a cycle.

Keep exploring!
