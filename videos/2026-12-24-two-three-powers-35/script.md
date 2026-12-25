# 2⁵ + 3 = 2³ + 3³: Coincidence? | AMC 10 Number Theory

## The question

Two to the fifth, plus three, is thirty-five. So is two cubed plus three cubed!

Here's today's AMC 10-style puzzle. Take two to the m, plus three to the n.

The exponents m and n are whole numbers from one to sixty.

How many ordered pairs of exponents make that sum divisible by thirty-five?

Hi, I'm Vantee.

Choice A: seventy-five. Choice B: one hundred twenty. Choice C: one hundred fifty. Choice D: three hundred. Choice E: four hundred fifty.

So we pick two exponents: one for the two, and one for the three.

Ordered means five then one, and one then five, are two different pairs.

Sixty times sixty is three thousand six hundred pairs. Let's find a pattern instead!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Test 7, Then Test 5

Thirty-five is five times seven. So our sum must pass two tests: divisible by seven, and by five.

Seven first. Divide the powers of two by seven, and keep only the remainders.

We get two, then four. Doubling again gives eight, which leaves one. Then it repeats!

Powers of three: keep tripling. Three, two, six, four, five, one, and then it repeats.

The two remainders must add to seven: two with five, four with three, one with six.

Now find three, six and five in the bottom cycle. Spots one, three and five!

So the exponent on three must be ODD. That leaves thirty values.

And each odd value needs just one of the three spots in the top cycle.

Next, the five test. Powers of two leave two, four, three, one, and repeat.

Powers of three leave three, four, two, one, and repeat.

We only need the odd spots of the bottom cycle. Those leave three or two.

The remainders must add to five. So three needs a two, and two needs a three.

So this test picks just one of the four spots in the top cycle.

Let's put the exponent one on the three. The seven test allows m to be two, five, eight or eleven.

The five test allows one, five or nine. Both tests agree on five!

Is there always one match? Put the numbers one to twelve in a table, by their spots in both cycles.

Three spots times four spots is twelve boxes. Each box gets exactly one number!

Then it repeats every twelve. Sixty is five twelves, so that's five values of m.

Thirty odd exponents times five is one hundred fifty. The answer is C!

## Solution 2: The Slide Trick

Remember our opening? Both sums made thirty-five. That was no accident!

From the first sum to the second, one exponent drops by two, and the other climbs by two.

Dropping divides by four. Climbing multiplies by nine.

And four times nine is thirty-six, just one more than thirty-five!

So take four times the new sum. It's the old sum, plus thirty-five copies of three to the n.

Four shares no factor with thirty-five. So the two sums always pass together, or fail together!

Now draw a grid. Each slide goes two left and two up. The columns repeat every twelve.

That's because powers of two, divided by thirty-five, leave twelve different remainders, then start over.

Row one adds three, so we need remainder thirty-two. It appears once, in column five.

Row two adds nine, so we need remainder twenty-six. It never appears!

Now slide! Every odd row gets one match in twelve columns. Every even row gets none.

There are thirty odd rows, with five matches each. That's one hundred fifty again!

Which way to pick? The two tests work often. The slide needs a lucky product, like thirty-six.

## Common traps

Choice D, three hundred, is sixty times five. It forgets that the exponent on three must be odd.

Choice E, four hundred fifty, is thirty times fifteen. It finds m with the five test only.

Choice B, one hundred twenty, is thirty times four. You'd get it if matches came every fifteen.

But the five test repeats every FOUR steps, not five. Three times four is twelve.

Choice A, seventy-five, is fifteen times five. You'd get it by losing half of the odd exponents.

## Your turn: a variant

Your turn! Now the exponents m and n go from one to thirty-six.

How many ordered pairs give two to the m and three to the n the SAME remainder, divided by thirty-five?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Same remainder for thirty-five means the same for seven, and the same for five.

Seven first. Two, four and one sit at spots two, four and six. So the exponent on three is EVEN.

That's eighteen values. Each one again picks one spot of three, and one spot of four.

So we get one match in every twelve. Thirty-six is three twelves, so three matches.

Eighteen times three. The answer is fifty-four!

## Recap

Split the divisor into parts that share no factor. Then watch each remainder repeat.

Start with the test that shrinks the list most. Here, seven threw out every even exponent!

Keep that pencil moving!
