# Digit Sums Divisible by Eight, Twice in a Row

## The question

n and n plus one: both digit sums divisible by eight?

Guess first: how many below ten thousand?

Hi, I'm Vantee.

Let S of m be the sum of the digits of m.

For how many positive whole numbers n, less than ten thousand,

are S of n and S of n plus one both divisible by eight?

Here are the five choices.

So the digit sum of n must be a multiple of eight.

Then we add one, and the new digit sum must be a multiple of eight too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Key step: Watch the carry

Welcome back! Let's add one to a few numbers and watch the digit sum.

Twenty-three plus one is twenty-four. The digit sum goes from five to six.

Usually the digit sum goes up by just one.

But two numbers one apart can't both be multiples of eight. We need a carry!

Thirty-nine plus one is forty. The digit sum goes from twelve to four.

The nine became a zero, so we lost nine. The carry gave one back. Down by eight!

A drop of eight is perfect: twenty-four drops to sixteen, still a multiple of eight.

With two nines at the end, we lose nine twice and gain one. Down by seventeen.

Three nines: down by twenty-six. Four nines: down by thirty-five.

None of those is a multiple of eight. So n ends in exactly one nine.

Write n as four digits: a, b, c, and a nine. Short numbers get leading zeros.

The tens digit, which we call c, can't be nine, or we'd have two nines.

We need a plus b plus c plus nine to be a multiple of eight.

So a plus b plus c is one less than a multiple of eight.

At most, it's nine plus nine plus eight: twenty-six. So it's seven, fifteen, or twenty-three.

## Solution 1: Sum by sum

Let's make a list, one sum at a time. First, a handy tool.

How many ways can two digits add up to a total?

Up to nine, it's the total plus one. A total of seven has eight ways.

Above nine, it's nineteen minus the total. A total of fifteen has four ways.

Sum seven: c goes from zero to seven, and a plus b makes up the rest.

That's eight plus seven plus six, all the way down to one. Thirty-six numbers.

Sum fifteen: c goes from zero to eight, so a plus b goes from fifteen down to seven.

Four, five, six, seven, eight, nine, ten, nine, eight. That's sixty-six numbers.

Sum twenty-three: c goes from five to eight. One, two, three, four ways. That's ten numbers.

Thirty-six plus sixty-six plus ten is one hundred twelve! Choice B.

## Solution 2: Choose c last

Here's a slicker count. Pick a and b first: ten times ten, one hundred ways.

Now c runs from zero to eight. Their remainders by eight are zero to seven, then zero again.

So exactly one c makes the total work, unless c may be zero or eight. Then two work.

That happens when a plus b is already one less than a multiple of eight: seven or fifteen.

Eight pairs make seven, and four pairs make fifteen. That's twelve bonus numbers.

One hundred plus twelve is one hundred twelve. Same answer!

When would you pick this one? When the list of sums gets long, like with six digits.

## Common traps

Choice E, twelve hundred forty-eight, only checks S of n. It forgets n plus one.

Choice D, one hundred fifty-six, is what you'd get from twelve hundred forty-eight divided by eight.

But the next digit sum isn't random. The carry decides it.

Choice C, one hundred twenty-four, is what you'd get if you let the tens digit be nine too.

Take six hundred ninety-nine: digit sum twenty-four. But seven hundred has digit sum seven.

Two or more nines roll over, so the sum drops too far.

Ending in nine-nine needs a plus b to be six or fourteen: seven plus five, so twelve sneak in.

Choice A, eleven, is what you'd get if you only checked numbers below one thousand.

## Your turn: a variant

Your turn! This time, take n below one thousand.

How many n have S of n and S of n plus one both divisible by four?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

A drop of eight is a multiple of four. Drops of seventeen and twenty-six are not.

So n is b, c, nine, with c not nine.

Nine is eight plus one, so b plus c plus one must be divisible by four.

Pick b first: ten ways. From zero to eight, two values of c fit each time.

But when b is three or seven, three values fit. Twenty plus two is twenty-two!

## Recap

Adding one raises the digit sum by one, unless nines roll over.

Each nine at the end costs nine, and the carry gives one back. Count the nines!

Keep exploring, and I'll see you next time!
