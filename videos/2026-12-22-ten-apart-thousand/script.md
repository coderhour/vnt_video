# Ten Apart, Three Zeros: (n²−1)(n²−11) | AMC 10-Style Level 5

## The question

Two friends square the same number. Then one subtracts one, and the other subtracts eleven.

They multiply their results. When does the product end in three zeros?

For how many whole numbers n from one to five hundred,

is n squared minus one, times n squared minus eleven, divisible by one thousand?

Choice A: twenty. B: forty. C: sixty. D: eighty. E: one hundred.

Hi, I'm Vantee.

Divisible by one thousand means the product ends in three zeros.

One thousand is eight times one hundred twenty-five: three twos and three fives. So let's count them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the twos and fives

Start with the twos. If n is even, n squared is even, so both parts are odd. No twos at all.

So n must be odd. Then n squared minus one is n minus one, times n plus one.

Those are two even numbers in a row, like four and six. One of them is a multiple of four.

So that part holds at least three twos. Every odd n passes the twos test!

Now the fives. We need three of them. Here's the key: the two parts are always ten apart.

Ten is a multiple of five. So if one part is a multiple of five, the other one is too.

But ten is NOT a multiple of twenty-five. So they can't both be multiples of twenty-five.

So one part gets just one five. For three fives, the other part must be a multiple of twenty-five.

Case one: n squared minus one is a multiple of twenty-five. That's n minus one, times n plus one.

Those two are only two apart, so they can't both hold a five. One of them holds the twenty-five.

So n is one more or one less than a multiple of twenty-five: remainder one or twenty-four.

Case two: n squared minus eleven is a multiple of twenty-five. Here's a neat trick.

Eleven plus twenty-five is thirty-six, a perfect square!

n squared minus eleven sits twenty-five above n squared minus thirty-six. They pass or fail together.

n squared minus thirty-six is n minus six, times n plus six. Twelve apart, so only one holds a five.

So n is six more or six less than a multiple of twenty-five: remainder six or nineteen.

Together: n leaves remainder one, six, nineteen or twenty-four when divided by twenty-five.

But n must also be odd. From one to fifty, each remainder shows up twice: once odd, once even.

The odd ones are one, nineteen, thirty-one and forty-nine. Four in every fifty.

Check nineteen: three hundred sixty times three hundred fifty.

Three hundred sixty brings three twos and a five. Three hundred fifty brings two fives. It works!

Five hundred is ten blocks of fifty. Ten times four is forty. The answer is B, forty!

## Solution 2: last two digits

Let's try a second way, using last digits. We need fives, and n is odd.

So n squared minus one must end in zero. That means n ends in one or nine.

Now write n squared minus one as ten times k. Then n squared minus eleven is ten times k minus one.

So the product is one hundred, times k, times k minus one.

k and k minus one are neighbors, so one is even. We still need one more five.

So k or k minus one is a multiple of five. That means k ends in zero, one, five or six.

And the last digit of k is the tens digit of n squared!

Add fifty to n, and its square grows by one hundred n plus two thousand five hundred. That ends in zero zero.

So the last two digits of n squared repeat every fifty. Let's check one block.

Odd numbers ending in one or nine, up to forty-nine, make ten numbers. Here are their squares' last two digits.

Tens digit zero, one, five or six? Only one, nineteen, thirty-one and forty-nine pass.

Four in every fifty again, so forty. Same answer!

When would you pick this one? When the divisor is a power of ten, so last digits tell the story.

## Common traps

Choice A, twenty, is what you'd get if you only check n squared minus one. Nineteen and thirty-one go missing.

Choice C, sixty, is what you'd get if you forget the odd rule in case one only.

But n equals twenty-four makes both parts odd. There are no twos at all.

Choice D, eighty, is what you'd get if you forget that n must be odd: four remainders in every twenty-five.

Choice E, one hundred, counts every odd n ending in one or nine. That's only enough for two fives.

Check n equals nine: eighty times seventy. Just two fives, so it fails.

## Your turn: a variant

Your turn! Take n squared minus four, times n squared minus fourteen.

For how many n from one to three hundred is it divisible by one thousand?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

This time odd n makes both parts odd. Even n gives a multiple of four times an even number. Three twos!

The parts are ten apart again. And fourteen plus fifty is sixty-four, a perfect square.

So n is two or eight away from a multiple of twenty-five: remainder two, eight, seventeen or twenty-three.

The even ones up to fifty: two, eight, forty-two and forty-eight. Six blocks of fifty make twenty-four.

## Recap

The big idea: two parts ten apart get a five together, but only one can be a multiple of twenty-five.

So for three fives, one part must be a multiple of twenty-five.

Keep that pencil moving!
