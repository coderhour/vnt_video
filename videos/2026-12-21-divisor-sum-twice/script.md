# Sum of Divisors, Twice: Exactly 2n? | AMC 8-Style Level 5

## The question

Add up two's divisors, then that total's divisors. Martin lands on exactly double!

Hi, I'm Vantee.

Here's the AMC 8-style question. Let S of n be the sum of all the positive divisors of n.

For how many numbers n from one to twenty-five is S of S of n equal to two n?

Choice A is one, B is two, C is three, D is four, and E is five.

So it's two steps: add up the divisors of n, then add up the divisors of that total.

We want the final total to be exactly double n, like Martin's two: three, then four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: check every n

Welcome back! Let's make a table: n, then S of n, then S of that. The end must be double n.

Handy fact: a prime's divisors are just one and itself. So its sum is the prime plus one.

Start at one. Its only divisor is one, so we get one, and one again. That's not two. Out!

Two gives three. Three is prime, so the next step gives four. That's double two. A winner!

Now the other primes. Three gives four, then seven. Five gives six, then twelve. Seven gives eight, then fifteen.

Double would be six, ten and fourteen. Seven came close, fifteen versus fourteen, but close doesn't count!

Thirteen gives fourteen, then twenty-four. That's short of twenty-six.

Eleven, seventeen, nineteen and twenty-three land on twenty-eight, thirty-nine, forty-two and sixty: way past double.

Next, the powers of two. Four's divisors add to seven, a prime. So the next step gives eight: double four!

Eight's divisors add to fifteen, not a prime. Fifteen's divisors add to twenty-four, not sixteen. Out!

Sixteen's divisors add to thirty-one, another prime. Then thirty-two, which is double sixteen. Another winner!

Nine looks sneaky. Its divisors add to thirteen, a prime, and then fourteen. But double nine is eighteen.

Twenty-five gives thirty-one, then thirty-two. Double twenty-five is fifty. Out!

Six's divisors add to twelve, already double six. The next step, twenty-eight, can only climb higher.

Twelve, eighteen, twenty and twenty-four pass double at step one: twenty-eight, thirty-nine, forty-two, sixty.

That leaves ten, fourteen, fifteen, twenty-one and twenty-two.

Their second sums are thirty-nine, sixty, sixty, sixty-three and ninety-one. All way past double.

So our winners are two, four and sixteen. The count is…

Three numbers! Choice C.

## Solution 2: why powers of two win

Why those three? When the sum S of n is a prime, the next step just adds one.

So we need S of n plus one to equal two n. That means S of n must be two n minus one.

Powers of two do exactly that. One plus two plus four is seven, one less than double four.

For two, four, eight and sixteen, S of n is three, seven, fifteen and thirty-one.

Only fifteen isn't prime, so only eight fails. Use this to spot winners fast, and the table to be sure.

## Common traps

Choice B, two, misses sixteen, the biggest power of two up to twenty-five.

Choice E, five, is what you'd get if you kept every n with a prime sum: two, four, nine, sixteen and twenty-five.

But a prime sum only means the next step adds one. Nine and twenty-five land on fourteen and thirty-two.

Choice D, four, is what you'd get if you assumed every power of two works, eight included.

Choice A, one, is what you'd get if you only checked the primes. Only two wins there.

## Your turn: double plus one

Your turn! Same sum S, same numbers from one to twenty-five.

For how many n is S of S of n equal to two n plus one?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Double plus one: the answer

Our table already has what we need. Now we want one more than double.

Three gives seven, and seven is double three plus one. Seven gives fifteen: double seven plus one!

Every other row misses. Rows already past double only climb higher.

Fun twist: three and seven are each one below a power of two.

So the count is…

Two numbers!

## Recap

The big idea: go one step at a time, and remember a prime's divisor sum is the prime plus one.

When S of n is prime, you need S of n to be two n minus one. Powers of two are built for that.

Pick any number tonight, add its divisors twice, and see where it lands. Happy adding!
