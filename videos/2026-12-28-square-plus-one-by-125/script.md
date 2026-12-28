# How Soon Does 125 Divide n²+1? | AMC 10 Number Theory

## The question

From one to one hundred twenty-five, only two numbers pass this test.

Let's find the smaller one.

What is the smallest positive integer n for which n squared plus one is divisible by one hundred twenty-five?

Choice A: seven. B: forty-three. C: fifty-seven. D: sixty-eight. E: one hundred eighteen.

Hi, I'm Vantee.

So we square n, add one, and want a multiple of one hundred twenty-five.

We want the smallest n that does it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: climb the fives

One hundred twenty-five is five times five times five.

So a multiple of it must also be a multiple of five and of twenty-five. Let's climb in that order.

Start with five. n squared plus one must end in zero or five.

So n squared ends in nine or four. Then n ends in two, three, seven, or eight.

Next rung: twenty-five. Test the numbers up to twenty-five with those endings.

Two, three, seven, and eight give five, ten, fifty, and sixty-five. Only fifty is a multiple of twenty-five.

Of the other six, only eighteen works. It gives three hundred twenty-five, thirteen twenty-fives.

What about bigger numbers? Adding twenty-five to n adds fifty n plus six hundred twenty-five to n squared.

Both parts are multiples of twenty-five. So a jump of twenty-five never changes pass or fail on this rung.

That means we only need to jump from seven and from eighteen.

In order, the list starts seven, eighteen, thirty-two, forty-three.

Top rung: one hundred twenty-five. Eight of them make one thousand, so only the last three digits matter.

They must be zero, one hundred twenty-five, two hundred fifty, and so on, up to eight hundred seventy-five.

Seven gives fifty, and eighteen gives three hundred twenty-five. Neither ending is on that list.

Thirty-two gives one thousand twenty-five. Its ending, twenty-five, isn't there either.

Forty-three gives one thousand eight hundred fifty. Its ending, eight hundred fifty, fails too.

Next is seven plus two jumps, fifty-seven. It gives three thousand two hundred fifty.

That ends in two hundred fifty. It's twenty-six times one hundred twenty-five!

So the answer is fifty-seven, choice C.

## Solution 2: count the jumps

What if that list ran on and on? Let's work out how many jumps we need.

Start at seven and make k jumps, so n is seven plus twenty-five k.

Square it and add one: fifty, plus three hundred fifty k, plus six hundred twenty-five k squared.

Six hundred twenty-five is five times one hundred twenty-five. That last part always passes, so set it aside.

Divide the rest by twenty-five. That gives two plus fourteen k.

Twenty-five fives make one hundred twenty-five, so two plus fourteen k must be a multiple of five.

Zero jumps gives two. One jump gives sixteen. Two jumps gives thirty, a multiple of five!

Seven plus two jumps is fifty-seven.

Now start at eighteen. This time we get three hundred twenty-five, plus nine hundred k, plus the same last part.

Divide by twenty-five again. That gives thirteen plus thirty-six k.

Zero jumps gives thirteen. One jump gives forty-nine. Two jumps gives eighty-five, a multiple of five!

Eighteen plus two jumps is sixty-eight. It passes too, but fifty-seven is smaller.

When would you pick this one? When the list of jumps gets long.

## Common traps

Now the traps. Choice A, seven, gives fifty. That's what you'd get if you stopped at twenty-five.

Choice B, forty-three, is what you'd get if you made one jump from eighteen and stopped.

But one thousand eight hundred fifty is seventy-four twenty-fives, and seventy-four isn't a multiple of five.

Choice D, sixty-eight, really does pass. It's what you'd get if you only jumped from eighteen.

Choice E is one hundred twenty-five minus seven. Its square leaves the same remainder as seven squared.

Seven fails, so one hundred eighteen fails too.

## Your turn: a variant

Your turn! Find the smallest positive n with n squared plus one divisible by two hundred eighty-nine.

Hint: two hundred eighty-nine is seventeen times seventeen.

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

First rung: seventeen. Test n from one to seventeen, and only four and thirteen pass.

Now make jumps of seventeen. The list starts four, thirteen, twenty-one, thirty.

Divide each n squared plus one by seventeen: one, ten, twenty-six, fifty-three. No multiples of seventeen.

Next is four plus two jumps, thirty-eight. That gives eighty-five, which is five seventeens!

So the smallest n is thirty-eight.

## Recap

Big idea: climb a prime's powers. Pass the small one, then jump by it to pass the big one.

Keep that pencil moving!
