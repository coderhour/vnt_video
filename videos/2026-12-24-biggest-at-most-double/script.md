# How Many Subsets Pass the Double Test? | AMC 10 Counting

## The question

Twelve numbers make over four thousand sets.

But fewer than two hundred of them get through one little test. How many exactly?

How many nonempty subsets of the numbers one through twelve

have their largest element at most twice their smallest element?

Hi, I'm Vantee.

Choice A, sixty-three. Choice B, one hundred twenty-six. Choice C, one hundred seventy-seven.

Choice D, one hundred eighty-eight. Choice E, one hundred eighty-nine.

A subset is any group of these numbers. Nonempty means it has at least one number.

The set four, five, eight passes. Double four is eight, and nothing goes past that.

The set four, five, nine fails. Nine is more than double four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort by Smallest

Let's sort the sets by their smallest number.

Say the smallest is four. Double four is eight, so nothing can go past eight.

So the other numbers can only come from five, six, seven and eight.

Each one is in or out. That's two choices, four times.

Two times two times two times two is sixteen sets.

Every one of them works! The smallest stays four, and nothing goes past eight.

Now let's use the same idea for every smallest number.

If the smallest is one, only two can join. In or out, that's two sets.

If the smallest is two, three and four can join. That's four sets.

Each step up lets one more number join, so the count doubles.

Smallest three gives eight, four gives sixteen, five gives thirty-two, and six gives sixty-four.

But smallest seven is different. Double seven is fourteen, and our numbers stop at twelve.

So only eight through twelve can join. That's five numbers, so thirty-two sets.

From here on, one fewer number can join each time, so the count halves.

Smallest eight gives sixteen, nine gives eight, ten gives four, and eleven gives two.

If the smallest is twelve, nothing can join. That's one set, just twelve by itself.

Now add them up. Smallest one through six gives one hundred twenty-six sets.

Smallest seven through twelve gives sixty-three sets.

One hundred twenty-six plus sixty-three is one hundred eighty-nine. The answer is E!

## Solution 2: Sort by Largest

What if we sort by the largest number instead?

Say the largest is ten. Then the smallest must be at least five.

So five, six, seven, eight and nine are each in or out. That's thirty-two sets.

Now say the largest is eleven. Half of that is five and a half, so the smallest is at least six.

Six through ten can join. That's five numbers again, so thirty-two sets again!

The counts come in pairs. Largest two and three give two each. Four and five give four each.

Six and seven give eight each. Eight and nine give sixteen each.

Largest one gives one set. Largest twelve gives sixty-four, because six through eleven can join.

Two, four, eight, sixteen and thirty-two add up to sixty-two. Twice that is one hundred twenty-four.

Add one and sixty-four, and we get one hundred eighty-nine. Same answer!

Pick this way when the top end gets in the way. Here, twelve never cuts a list short.

## Common traps

Choice A, sixty-three, counts only the sets whose smallest number is seven or more.

Choice B, one hundred twenty-six, counts only the sets whose smallest number is six or less.

Each one is just part of the total. We need both parts.

Choice C, one hundred seventy-seven, leaves out the twelve one-number sets.

But five by itself passes! Its largest and smallest are both five, and double five is ten.

This is Choice D, one hundred eighty-eight. It misses just one set: twelve by itself.

Nothing can join twelve, but twelve alone still counts.

## Your turn: a variant

Your turn! Now use the numbers one through eight.

How many nonempty subsets have their largest element at most THREE times their smallest?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

If the smallest is one, two and three can join. That's four sets.

If the smallest is two, three through six can join. That's sixteen sets.

Triple three is nine, past the end. So four through eight can join three, and that's thirty-two sets.

After that, the count halves: sixteen, eight, four, two and one.

Add them all up. The answer is eighty-three!

## Recap

Fix the smallest number, list who can join, and each one is in or out.

Check where the numbers stop, and remember the one-number sets.

See you at the next one!
