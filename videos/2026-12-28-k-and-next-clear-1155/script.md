# k and k+1 vs 1155: How Many Survive? | AMC 10 Number Theory

## The question

Four passes, but five goes right into one thousand one hundred fifty-five. Pair rejected!

Hi, I'm Vantee.

Today's AMC 10-style question: for how many integers k, from one to one thousand one hundred fifty-five,

do both k and k plus one have no common factor greater than one with one thousand one hundred fifty-five?

Choice A: one hundred five. Choice B: one hundred thirty-five. Choice C: two hundred forty.

Choice D: four hundred eighty. Choice E: nine hundred forty-five.

Two numbers have to pass the same test: k, and its next-door neighbor, k plus one.

Try k equals one. One and two each share only the factor one with one thousand one hundred fifty-five. It works!

Now k equals four. Four passes, but five is a factor of one thousand one hundred fifty-five. So k equals four fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The key idea: two remainders out

Welcome back! First, let's break the big number into primes.

One thousand one hundred fifty-five is three times five times seven times eleven.

A number shares a factor bigger than one with it only if it's a multiple of one of these primes.

So neither k nor k plus one may be a multiple of three, five, seven or eleven.

Now take just one prime. If k leaves remainder zero, then k itself is a multiple. Out!

If k leaves a remainder one less than the prime, then k plus one is a multiple. Out!

So each of our four primes knocks out exactly two remainders.

## Solution 1: four filters

Let's pour all one thousand one hundred fifty-five numbers through four filters, one for each prime.

Filter three: remainders zero and two are out. Only remainder one is left.

That's one number in every three: one, four, seven, ten, and so on. So three hundred eighty-five pass.

Filter five: remainders zero and four are out. One, two and three stay.

Are the survivors spread evenly? One, four, seven, ten, thirteen hit each remainder by five once.

That pattern keeps repeating, so three fifths of them pass.

One fifth of three hundred eighty-five is seventy-seven. Three of those make two hundred thirty-one.

Filter seven: remainders zero and six are out. Five of the seven remainders stay.

The survivors now repeat every fifteen numbers: one, seven, thirteen, then sixteen, and so on.

Each jump of fifteen moves the remainder by seven up by one, so all seven take turns.

Five sevenths of two hundred thirty-one is one hundred sixty-five.

Filter eleven: remainders zero and ten are out. Nine of the eleven remainders stay.

Now the survivors repeat every one hundred five numbers. Let's follow number one as it jumps.

Each jump adds six to its remainder by eleven, wrapping past ten: one, seven, two, eight. All eleven show up once.

So nine elevenths pass. One eleventh of one hundred sixty-five is fifteen, and we take nine fifteens.

The answer is one hundred thirty-five, choice B!

## Solution 2: remainder codes

Here's a slicker count. Give every number a code: its remainders by three, five, seven and eleven.

Three times five times seven times eleven makes one thousand one hundred fifty-five possible codes.

No two of our numbers share a code. Their gap would be a multiple of one thousand one hundred fifty-five, and that's too big.

We have as many numbers as codes, so every code shows up exactly once.

Now count the allowed codes. By three, one choice. By five, three choices.

By seven, five choices. By eleven, nine choices.

One times three times five times nine is one hundred thirty-five. Same answer!

When would you pick this one? When the list is one full block, like one to one thousand one hundred fifty-five.

## Common traps

Choice D, four hundred eighty, is what you'd get by checking only k: two times four times six times ten.

That lets four sneak in, even though five is a factor of one thousand one hundred fifty-five.

Choice C, two hundred forty, is what you'd get by checking k fully, but k plus one only for three.

Choice A, one hundred five, is what you'd get by stretching a pattern: one, three, five, and then seven.

But after seven, the next prime is eleven, not nine. Eleven minus two is nine, not seven.

Choice E, nine hundred forty-five, is what you'd get by checking only the prime eleven.

That lets two sneak in. But two plus one is three, and three is a factor too.

## Your turn: a variant

Your turn! For how many integers k, from one to two hundred seventy-three,

do both k and k plus one have no common factor greater than one with two hundred seventy-three?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Two hundred seventy-three is three times seven times thirteen.

Take away two remainders each time. By three, one is left. By seven, five. By thirteen, eleven.

One times five times eleven is fifty-five. The answer is fifty-five!

## Recap

When k and k plus one must both avoid an odd prime, exactly two remainders are out.

Over one full block, count what's left for each prime, then multiply.

You have got this!
