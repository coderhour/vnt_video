# Digit Sums That Are Multiples of Five, Twice in a Row

## The question

n and n plus one: both digit sums multiples of five?

Guess first: how many below one million?

Hi, I'm Vantee.

For how many positive whole numbers n, less than one million,

are the digit sums of n and of n plus one both multiples of five?

Here are the five choices.

So add up all the digits of n. That digit sum must be a multiple of five.

Then we add one, and the new digit sum must be a multiple of five too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Key step: Watch the carry

Welcome back! Let's add one to a few numbers and watch the digit sum.

Twenty-three plus one is twenty-four. The digit sum goes from five to six.

Usually the digit sum goes up by just one.

But two numbers one apart can't both be multiples of five. We need a carry!

Thirty-nine plus one is forty. The digit sum goes from twelve to four.

The nine became a zero, so we lost nine. The carry gave one back. Down by eight!

A drop of eight won't work. From one multiple of five to another, we move by fives.

With two nines at the end, we lose nine twice and gain one. Down by seventeen.

Three nines: down by twenty-six. Four nines: down by thirty-five.

Thirty-five is a multiple of five! So four nines at the end can work.

Five nines: down by forty-four. Six nines: down by fifty-three. Neither one works.

So n ends in exactly four nines.

Write n as six digits: a, b, and four nines. Short numbers get leading zeros.

The digit b can't be nine, or we'd have five nines.

Four nines make thirty-six. So a plus b plus thirty-six must be a multiple of five.

Thirty-six is one past thirty-five. So a plus b is one less than a multiple of five.

At most, it's nine plus eight: seventeen. So it's four, nine, or fourteen.

## Solution 1: Sum by sum

Let's make a list, one sum at a time.

Sum four: a goes from zero to four, and b makes up the rest. That's five numbers.

Sum nine: a goes from zero to nine, which looks like ten pairs.

But if a is zero, b is nine, and that's not allowed. So it's nine numbers.

Sum fourteen: a is at most nine, so b is at least five. And again, b can't be nine.

So b is five, six, seven, or eight. That's four numbers.

Five plus nine plus four is eighteen! Choice C.

## Solution 2: Choose b first

Here's a slicker count. Pick b first: zero to eight, so nine ways.

Now a runs from zero to nine. Divide each one by five and look at the remainders.

Zero, one, two, three, four, then the same five again. Each remainder shows up twice.

So whatever remainder we need, exactly two values of a have it.

Say b is two. Then a can be two or seven, and the sum is four or nine.

Nine ways for b, times two for a, is eighteen. Same answer!

When would you pick this one? When the list of sums gets long.

## Common traps

Choice A, zero, is what you'd get if you thought the digit sum always goes up by one.

Choice D, twenty, is what you'd get if you let b be nine too.

Take five hundred ninety-nine thousand, nine hundred ninety-nine: digit sum fifty.

Add one: six hundred thousand, digit sum six. Five nines, so the drop is forty-four.

The other extra is ninety-nine thousand, nine hundred ninety-nine. Five nines again.

Choice B, nine, is what you'd get if you only counted the pairs that add to nine.

Choice E, thirty-six, is the digit sum of the four nines. It's a step, not the count.

## Your turn: a variant

Your turn! This time, take n below one hundred thousand.

For how many n are the digit sums of n and n plus one both multiples of thirteen?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Which drop is a multiple of thirteen? Twenty-six. So n ends in exactly three nines.

Write n as a, b, and three nines, with b not nine.

Three nines make twenty-seven, one past twenty-six. So a plus b must be twelve.

Since a is at most nine, b is at least three. And b can't be nine.

So b goes from three to eight. That's six numbers!

## Recap

Adding one raises the digit sum by one, unless nines roll over.

Each nine at the end costs nine, and the carry gives one back. Count the nines!

Keep exploring, and I'll see you next time!
