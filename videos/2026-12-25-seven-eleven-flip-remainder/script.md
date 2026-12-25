# 792 Divisors of 12!: How Many Leave 1? | AMC 10 Divisors

## The question

Seven and eleven both leave remainder three when you divide by four.

Multiply them, and seventy-seven leaves only ONE!

Here's the question. How many positive divisors of twelve factorial

leave remainder one when divided by four?

Twelve factorial means one times two times three, all the way up to twelve.

Choice A: eighteen. B: thirty-six. C: seventy-two. D: three hundred ninety-six. E: four hundred thirty-two.

Hi, I'm Vantee.

So each number has two tests. First, it must divide twelve factorial evenly.

Second, when we divide that number by four, exactly one must be left over.

Twenty-one passes both tests. Fifteen divides twelve factorial too, but it leaves three. So it's out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the flips

Welcome back! Let's split every number from two to twelve into primes.

We collect ten twos, five threes, two fives, one seven and one eleven.

Every divisor is built from some of these primes. What if it uses a two?

Then it's even, and an even number can't leave remainder one. So we use no twos!

We can use zero to five threes. That's six choices. Zero to two fives gives three choices.

The seven is in or out, and so is the eleven. That's two choices each.

Six times three times two times two makes seventy-two odd divisors.

Divide an odd number by four, and it leaves one or three. Let's see how multiplying changes that.

Five times a number is four copies, plus one more copy.

Four copies make full groups of four. So the extra copy decides, and the remainder stays the same.

Three times a number is four copies, MINUS one copy.

Take one away from complete rows of four, and three are left. Take three away, and one is left. It flips!

Seven is eight minus one, and eleven is twelve minus one. So three, seven and eleven are all flippers.

Start with the number one. Its remainder is one, and an even number of flips brings us back there.

So we need an even number of flippers in total. Let's make two cases.

Case one: use both the seven and the eleven, or neither. That's two ways, with an even number of flips.

Then the number of threes must be even: zero, two or four. Two times three makes six ways.

Case two: use only the seven, or only the eleven. That's two ways, with one flip.

Now the number of threes must be odd: one, three or five. That's six ways again.

Six plus six is twelve. Fives never flip, so all three choices of fives work each time.

Twelve times three is thirty-six. Choice B!

## Solution 2: pair them up

Can we skip the cases? Let's go back to all seventy-two odd divisors.

First, list the ones without an eleven. Six times three times two makes thirty-six.

Beside each one, write its partner: that number times eleven. Now all seventy-two are here, once each.

Eleven is a flipper. So in every pair, one number leaves one, and its partner leaves three.

Look at three and thirty-three. Three leaves three, and thirty-three leaves one.

Thirty-six pairs, with one winner in each. That's thirty-six again!

Pick this way when a flipper is just in or out, like eleven. If you can't make pairs, count the cases.

## Common traps

Choice A: eighteen. That's a quarter of seventy-two, as if odd numbers could leave four different remainders.

But they only leave one or three. So we split seventy-two into two groups, not four.

Choice C: seventy-two. That counts every odd divisor, even the ones that leave three.

Choice D: three hundred ninety-six. That's half of all seven hundred ninety-two divisors, with the even ones mixed in.

Choice E: four hundred thirty-two. You'd get that from all seventy-two odd ones, plus half of the even ones.

But no even divisor works. So the answer can never be more than seventy-two.

## Your turn: a variant

Your turn! This time, the number is ten factorial.

How many of its positive divisors leave remainder THREE when divided by four?

Pause the video, and look for a flipper that makes pairs!

*(Pause and try it: 5 s countdown)*

Ten factorial has eight twos, four threes, two fives and one seven. Leave out the twos again.

That's five choices for the threes, three for the fives and two for the seven. Thirty odd divisors!

Seven is a flipper, and it's in or out. So pair each number without a seven with seven times that number.

Thirty divisors make fifteen pairs, and each pair has one number that leaves three.

So the answer is fifteen!

## Recap

Multiply an odd number by three, seven or eleven, and its remainder flips between one and three.

A flipper that's in or out makes pairs, so exactly half the odd divisors leave one.

Happy solving!
