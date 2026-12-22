# n and n+1: Same GCD With 105? | AMC 10 Number Theory

## The question

Lockers fourteen and fifteen.

G C Ds with one hundred five: seven and fifteen. No match!

Hi, I'm Vantee.

Today's AMC 10-style question: for how many integers n, from one to two hundred ten,

is the G C D of n and one hundred five equal to the G C D of n plus one and one hundred five?

Choice A: fifteen. Choice B: thirty. Choice C: forty-eight.

Choice D: sixty. Choice E: ninety-six.

The G C D is the biggest number that divides both numbers.

Try n equals one: one and two each share only one with one hundred five. It works!

Our lockers, fourteen and fifteen, share seven and fifteen. That fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## The key idea: neighbors

Welcome back! Say both G C Ds equal the same number, g.

Then g divides n, and g also divides n plus one.

So g divides the gap between them, and that gap is just one!

The only whole number dividing one is one. So both G C Ds must be one.

One hundred five is three times five times seven.

So neither n nor n plus one may be a multiple of three, five or seven.

And when that holds, both G C Ds are one, so they match. That's the whole rule.

## Solution 1: three filters

Let's pour the two hundred ten numbers through three filters, one for each prime.

Filter three: n can't be a multiple of three, and n plus one can't be either.

So n can't leave remainder zero or two when divided by three. Only remainder one is left.

That's one number in every three: one, four, seven, ten, and so on. Seventy numbers pass.

Filter five: n can't leave remainder zero. It can't leave four either, or n plus one is a multiple of five.

So the number n keeps remainders one, two and three: three out of every five.

The seventy are spread evenly: one, four, seven, ten, thirteen hit each remainder by five once.

So three fifths of seventy pass. That's forty-two.

Filter seven: n can't leave remainder zero or six. Five of the seven remainders stay.

The survivors repeat every fifteen numbers. Each jump of fifteen moves the remainder by seven up by one, so they cycle through all seven.

So five sevenths of forty-two pass. That's thirty.

Fun fact: one third, times three fifths, times five sevenths, is just one over seven.

Last, one seventh of two hundred ten is thirty!

The answer is thirty, choice B!

## Solution 2: remainder combos

Here's a slicker count. Look at just one block: one to one hundred five.

Each number has a remainder by three, a remainder by five, and a remainder by seven.

That's three times five times seven: one hundred five possible remainder combos.

No two numbers in the block share a combo. Their gap would be a multiple of one hundred five.

So every combo shows up exactly once in the block.

Allowed remainders: by three, one choice. By five, three choices. By seven, five choices.

One times three times five is fifteen numbers in each block.

Two blocks cover every number from one to two hundred ten, so thirty in all. Same answer!

When would you pick this one? When the allowed remainders are easy to list, just multiply.

## Common traps

Choice A, fifteen, is the count for just one block, one to one hundred five.

But our values of n go all the way up to two hundred ten. That's two blocks.

Choice C, forty-eight, is what you'd get by checking only n: allow everything but remainder zero. Two times four times six is forty-eight, for one block.

That keeps numbers like four, which shares only one with one hundred five.

But four plus one is five, which shares five. So four fails!

Choice E, ninety-six, is the same mistake over both blocks: forty-eight times two.

Choice D, sixty, is the result if you forgot that n plus one can be a multiple of three.

So two remainders by three pass: two times three times five is thirty per block, and sixty in all.

Then two would sneak in. But two plus one is three, which shares three with one hundred five.

## Your turn: a variant

Your turn! For how many integers n, from one to one hundred sixty-five,

is the G C D of n and one hundred sixty-five equal to the G C D of n plus one and one hundred sixty-five?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Neighbors share nothing, so both G C Ds must be one again.

One hundred sixty-five is three times five times eleven.

By three, one remainder is allowed. By five, three. By eleven, nine: all but zero and ten.

One times three times nine is twenty-seven, for one full block. The answer is twenty-seven!

## Recap

Neighbors like n and n plus one never share a factor bigger than one.

So equal G C Ds with a fixed number mean both are one. Count allowed remainders, prime by prime.

Happy solving!
