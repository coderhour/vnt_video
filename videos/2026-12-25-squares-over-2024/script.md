# Squares ÷ 2024: How Many Remainders? | AMC 10 Number Theory

## The question

No perfect square leaves remainder two when divided by two thousand twenty-four.

So how many remainders CAN a square leave?

How many different remainders can a perfect square leave when divided by two thousand twenty-four?

Choice A: one hundred forty-four. Choice B: one hundred ninety-two. Choice C: two hundred sixteen.

Choice D: two hundred eighty-eight. Choice E: four hundred thirty-two.

Hi, I'm Vantee.

Here's one. Forty-six squared is two thousand one hundred sixteen. Divide, and ninety-two is left over.

So ninety-two counts. Many squares can share a remainder, but we count each remainder once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Split 2024

Squaring every number up to two thousand twenty-three takes far too long. Let's break the problem up.

Two thousand twenty-four is eight times eleven times twenty-three.

So swap one big division for three small ones: by eight, by eleven and by twenty-three.

Take ninety-two. Its three small remainders are four, four and zero. Let's call that its code.

Could two different remainders share a code? Then eight, eleven and twenty-three would all divide their gap.

Those three share no factors, so two thousand twenty-four would divide the gap too.

But remainders stop at two thousand twenty-three, so the gap is too small. No sharing!

And there are eight times eleven times twenty-three codes. That's two thousand twenty-four, so each code is used exactly once.

Now count the codes that squares make. Start with eight, and square zero to seven.

The remainders are zero, one, four, one, then zero, one, four, one.

Bigger numbers just repeat these. So there are three different ones: zero, one and four.

Two thousand twenty-four is a multiple of eight, so leaving two there means leaving two here. That's why it's banned!

Next, eleven. Square zero to five: zero, one, four, nine, five, three.

Six is eleven minus five, so it acts like minus five. Its square matches five squared.

So six to ten mirror five down to one. Nothing new.

Zero is alone, and five mirror pairs give one each. That's six remainders.

With twenty-three, zero is alone, and the other twenty-two numbers make eleven mirror pairs.

Could two pairs match? Then twenty-three divides a squared minus b squared. That's a minus b, times a plus b.

Twenty-three is prime, so it divides a minus b or a plus b. Then a and b are equal, or mirror partners.

So different pairs never match. One plus eleven is twelve remainders.

Can we mix them freely? Let's order one from eight, nine from eleven, and zero from twenty-three.

So square a number whose code is five, then three, then zero. Every code has a number, and this one is sixty-nine!

The same trick works for any mix of square remainders. So we can multiply the counts.

Three times six is eighteen. Eighteen times twelve is two hundred sixteen.

The answer is two hundred sixteen, choice C!

## Solution 2: Three filters

Here's a second way: filters. Line up zero to two thousand twenty-three, and throw out what squares can't leave.

Filter one keeps numbers that leave zero, one or four when divided by eight.

That's three lists, each jumping by eight. Each list has two thousand twenty-four over eight, or two hundred fifty-three, numbers.

Filter two is eleven. Eight and eleven share no factors, so eleven jumps of eight hit every remainder once.

So every block of eleven keeps exactly six numbers.

Each list has twenty-three blocks. Twenty-three times six is one hundred thirty-eight, and three lists make four hundred fourteen.

The pattern now repeats every eighty-eight. So we have three times six, or eighteen, lists jumping by eighty-eight.

Each has twenty-three numbers, and they hit every remainder for twenty-three once. Filter three keeps twelve.

Eighteen times twelve is two hundred sixteen again! And solution one showed that squares really reach them all.

Pick filters to find the actual remainders. Pick codes when you only need the count.

## Common traps

Choice D, two hundred eighty-eight, uses four remainders for eight. That's what you'd get by halving eight.

But eight isn't prime, so more squares match. One, three, five and seven all leave one.

Choice A, one hundred forty-four, uses only zero and one for eight. It forgets that two squared is four.

Choice E, four hundred thirty-two, is what you'd get by doubling at the end, as if mirror partners counted twice.

Choice B, one hundred ninety-two, can't work. Eleven and twenty-three give six times twelve, seventy-two.

So the answer must be a multiple of seventy-two, and one hundred ninety-two isn't.

## Your turn: a variant

Your turn! How many different remainders can a perfect square leave when divided by one thousand one?

Here's a hint: one thousand one is seven times eleven times thirteen.

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

This time all three parts are odd primes. So zero is alone, and the rest make mirror pairs.

Seven has three pairs, so four remainders. Eleven gives six again. Thirteen has six pairs, so seven remainders.

Four times six is twenty-four. Twenty-four times seven is one hundred sixty-eight!

## Recap

Split into parts that share no factors. Count the square remainders for each part, then multiply.

Use mirror pairs for odd primes. For a part like eight, make the list.

Happy solving!
