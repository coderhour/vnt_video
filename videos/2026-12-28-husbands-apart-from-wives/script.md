# 8 People, No Husband by His Wife | AMC 10 Counting

## The question

Four couples in a row, and no husband next to his wife.

More than half of all the orders, or fewer?

Hi, I'm Vantee.

Four married couples stand in a row of eight places.

No husband stands next to his own wife. How many orders are possible?

The choices run from thirteen thousand four hundred forty up to forty thousand three hundred twenty.

So we have eight different people. Swap any two of them, and that's a new order.

We want the orders where all four couples are split up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Glue the couples

First, all the orders. Eight choices for the first place, seven for the next, and so on.

That's eight factorial: forty thousand three hundred twenty orders.

Counting good orders head-on is hard. Let's count the bad ones and subtract.

Bad means at least one couple stands together.

Say couple A stands together. Glue them into one block.

Now we arrange seven things: seven factorial, which is five thousand forty ways.

The block can flip two ways, so ten thousand eighty. Each couple gets the same count.

Four couples: forty thousand three hundred twenty. That's every order! Something is off.

An order with couples A and B both together got subtracted twice: once for A, once for B.

So we add those orders back once. This fix-up is called inclusion-exclusion.

Glue two couples: six things, so six factorial is seven hundred twenty. Times two flips, times two flips.

There are six ways to pick the two couples. That's seventeen thousand two hundred eighty to add back.

Orders with three couples together were subtracted three times, then added back three times.

So we subtract them once more. Five factorial, times eight flips, times four choices of couples.

That's three thousand eight hundred forty.

And all four together? Count it once, minus four, plus six, minus four. That's negative one.

So add those orders back once: four factorial times sixteen flips is three hundred eighty-four.

Now combine: subtract the singles, add the pairs, subtract the triples, add the four.

The first two numbers cancel. That leaves the pairs, minus the triples, plus the four.

So thirteen thousand eight hundred twenty-four orders work. That's choice B!

It's about one third of all the orders, so fewer than half. Was your guess right?

## Solution 2: Just letters

Here's a lighter way. Only couples matter, so call each couple by one letter.

Each order becomes a word with the letters A, B, C and D, each one used twice.

Eight factorial, divided by two four times over: two thousand five hundred twenty words.

Each word matches exactly sixteen orders, because each couple can swap places.

So let's count the good words, then multiply by sixteen.

Glue both copies of letter A together: seven letters, three of them doubled. That's six hundred thirty words.

Two couples glued: one hundred eighty words. Three glued: sixty. All four glued: twenty-four.

Subtract four times six hundred thirty, add six times one hundred eighty.

Subtract four times sixty, add twenty-four. That's eight hundred sixty-four good words.

Times sixteen, that's thirteen thousand eight hundred twenty-four orders again!

Pick this way when you like smaller numbers: no flips until the very end.

## Common traps

Choice E, forty thousand three hundred twenty, counts every order. It forgets the rule.

Choice C, seventeen thousand two hundred eighty, is what you'd get if you stopped after the pairs.

But then an order with three couples together still counts as good.

Choice A, thirteen thousand four hundred forty, is what you'd get if you skipped the last step.

Choice D, twenty-four thousand twenty-four, can't work. Good orders come in groups of sixteen.

Divide it by sixteen, and you don't get a whole number of words.

## Your turn

Your turn. Three couples and one friend stand in a row of seven places.

No couple stands together. How many orders are possible?

Pause the video and try it with either method!

*(Pause and try it: 5 s countdown)*

All the orders: seven factorial, five thousand forty. The friend never gets glued.

Glue one couple: six factorial, times two flips, times three couples. Subtract four thousand three hundred twenty.

Now glue two couples: five factorial, times four flips, times three choices. Then add back one thousand four hundred forty.

Glue all three: three blocks and the friend. Four factorial, times eight flips. Subtract one hundred ninety-two.

That leaves one thousand nine hundred sixty-eight orders!

## Recap

To keep couples apart, first glue them together, and count the bad orders.

Then fix the overlaps: subtract singles, add pairs, subtract triples, all the way to the end.

See you at the next one!
