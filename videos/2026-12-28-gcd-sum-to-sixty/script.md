# Can You Add 60 GCDs in a Minute? | AMC 10-Style Level 4

## The question

Add up sixty G C Ds by hand? You only need twelve little ones.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: the G C D of one and sixty, plus the G C D of two and sixty,

and so on, up to the G C D of sixty with itself. What's the total?

Choice A: three hundred. Choice B: three hundred thirty-six. Choice C: three hundred sixty.

Choice D: four hundred twenty. Choice E: four hundred eighty.

The G C D is the biggest number that divides both. The G C D of forty-two and sixty is six.

Here's a helpful start: sixty is four, times three, times five.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split into 4, 3 and 5

Welcome back! Four holds both twos of sixty. The other two parts are three and five.

So a G C D with sixty splits into three parts: the twos, the threes and the fives.

Look at forty-two. Its G C D with four is two, with three is three, and with five is one.

Two times three times one is six. And the G C D of forty-two and sixty is six!

Also, the G C D with four repeats every four numbers: five acts like one. Same idea for three and five.

Let's see why that helps, on a small case: twelve, which is four times three.

Put each number from one to twelve in a grid. Its row is its remainder when you divide by four.

Its column is its remainder when you divide by three. Every box gets exactly one number!

Two numbers in one box would differ by a multiple of four and of three, so of twelve. Too big here!

The rows give G C Ds with four: one, two, one, four. They add to eight.

The columns give G C Ds with three: one, one, three. They add to five.

Each box is its row part times its column part, and each row part meets each column part once.

So the grid adds to eight times five: forty. Adding all twelve by hand also gives forty!

Now sixty: stack five of these grids, one for each remainder when you divide by five.

That's four by three by five: sixty boxes. Same reason as before, so one number in each.

So the total is three small sums multiplied: the four sum, the three sum and the five sum.

We already have two of them: the four sum is eight, and the three sum is five.

Now the sum for five: one, two, three and four give one each, and five gives five. That's nine.

Eight times five is forty. Forty times nine is three hundred sixty!

That's choice C. And we only added twelve little G C Ds: four, then three, then five.

## Solution 2: group by GCD

Here's a second way: sort the sixty numbers by their G C D with sixty.

Every G C D is a divisor of sixty, and sixty has twelve divisors. So there are twelve groups.

Let's count one group: G C D exactly six. Its numbers must be multiples of six, between six and sixty.

Sixty is six times ten. So the number we multiply six by must share nothing with ten.

That leaves one, three, seven and nine. So we get six, eighteen, forty-two and fifty-four.

Four numbers, and each one gives six. That group adds twenty-four.

Do the same for every group. The first six groups add to one hundred thirty-two.

The other six add to two hundred twenty-eight. Together, that's three hundred sixty again!

When would you pick groups? When the number has only a few divisors, or to check your answer.

## Common traps

Here's a quick check. Our part for five adds up to nine, so the total must be a multiple of nine.

Only choice C passes! Let's see how you could land on the others.

Choice A, three hundred, is what you'd get if you stopped at fifty-nine. The last G C D adds sixty more.

Choice B, three hundred thirty-six, is what you'd get if you missed the group with G C D six.

Choice D, four hundred twenty, is what you'd get if you added that last sixty twice.

Choice E, four hundred eighty, is what you'd get from eight times six times ten.

That happens if three counts as a one AND a three, and five counts as a one AND a five.

But each number gives just one G C D. So those sums are five and nine, not six and ten.

## Your turn: thirty-six

Your turn! Add the G C D of every number from one to thirty-six, with thirty-six.

Hint: thirty-six is four times nine. Don't split it as six times six: two sixes share factors.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Thirty-six: the answer

The four sum is eight, just like before.

Now the sum for nine: six of the numbers from one to nine share nothing with nine. That's six ones.

Three and six give three each, and nine gives nine. Six plus six plus nine is twenty-one.

Eight times twenty-one is one hundred sixty-eight!

Why not six by six? Both remainders would always match, so most boxes would stay empty.

## Recap

Here's the big idea.

Split the number into prime powers, find one small G C D sum for each, and multiply.

See you at the next one!
