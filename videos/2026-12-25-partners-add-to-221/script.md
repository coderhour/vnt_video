# 221 Numbers, One Test: Who Passes? | AMC 10 Number Theory

## The question

Two hundred twenty-one numbers line up at a gate.

Will more than ten get through, or fewer? Guess now!

Find every integer n from one to two hundred twenty-one where n squared plus one is divisible by two hundred twenty-one.

What is the sum of all those numbers?

The choices are twenty-one, sixty-eight, two hundred twenty-one, four hundred forty-two, and six hundred sixty-three.

Hi, I'm Vantee.

So the gate opens when n squared plus one is a multiple of two hundred twenty-one.

Let's call the numbers that get through winners. We want the sum of all the winners.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Find the partners

Before we test anything, let's look for a pattern. Say n is a winner.

Give it a partner: two hundred twenty-one minus n. Square the partner, and you get three parts.

The first two parts are multiples of two hundred twenty-one. So only the n squared part matters.

That means if n wins, its partner wins too. Together they add up to two hundred twenty-one!

Two hundred twenty-one itself loses, with a remainder of one. So every winner's partner is on our list.

Now let's hunt. Two hundred twenty-one is thirteen times seventeen. Those are two different primes.

So n squared plus one must be a multiple of thirteen AND a multiple of seventeen.

Start with thirteen. Write n as thirteen q plus a remainder r.

Square it, and every part except r squared is a multiple of thirteen. So only r matters!

Remainders have partners too: r and thirteen minus r. So we only test zero to six.

r squared plus one gives one, two, five, ten, seventeen, twenty-six, and thirty-seven.

Only twenty-six is a multiple of thirteen. So r can be five, or its partner, eight.

For seventeen, test zero to eight. That adds fifty and sixty-five to our list.

Only seventeen itself works. So that remainder is four, or its partner, thirteen.

Each pair has its smaller number at one hundred ten or below. So let's search only there.

List the numbers that leave four or thirteen when you divide by seventeen.

Four, thirteen, twenty-one, thirty, and so on, up to one hundred six.

Now divide each one by thirteen. We need a remainder of five or eight.

Just two survive: twenty-one and forty-seven!

Let's check forty-seven. Its square plus one is two thousand two hundred ten. That is ten times two hundred twenty-one.

The partners are two hundred, and one hundred seventy-four. Just four winners, so fewer than ten!

Two pairs, each adding to two hundred twenty-one, make four hundred forty-two, choice D!

## Solution 2: Count, don't hunt

Did we need to find the winners at all? This time, let's only count them.

Give every number a seat. Its row is the remainder when you divide by thirteen.

Its column is the remainder when you divide by seventeen.

Thirteen rows of seventeen make two hundred twenty-one seats, one for every number.

Could two numbers share a seat? Then their gap is a multiple of thirteen AND seventeen.

That gap would be at least two hundred twenty-one. But our numbers are never that far apart!

So nobody shares, and every seat gets exactly one number.

Winners sit in row five or row eight, and in column four or column thirteen.

Two rows cross two columns at four seats. So there are exactly four winners.

Two hundred twenty-one is odd, so nobody is their own partner. Four winners make two pairs.

Two times two hundred twenty-one is four hundred forty-two again!

Pick this way when you only need the sum. You never have to find a single winner.

## Common traps

Choice A: twenty-one is only the smallest winner.

Choice B: sixty-eight adds twenty-one and forty-seven, but forgets their partners.

Choice C: two hundred twenty-one is the sum of just one pair. We have two.

Choice E: six hundred sixty-three would need three pairs. That's six winners, but we only have four.

## Your turn: a variant

Your turn! Now n goes from one to eleven hundred five, which is five times thirteen times seventeen.

Find the sum of every n where n squared plus one is divisible by eleven hundred five.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Start with five, our new prime. Testing zero, one, and two gives one, two, and five.

So the remainder is two, or its partner, three. That's two choices for five.

There are two choices for thirteen, and two for seventeen. Two times two times two is eight.

The primes are all different, so the seat idea still works. Each choice is exactly one winner.

Eight winners make four pairs, and each pair adds to eleven hundred five.

Four times eleven hundred five is four thousand four hundred twenty!

## Recap

When the winners come in pairs with the same sum, count the pairs, then multiply.

And when the primes are all different, test one prime at a time, then multiply the choices.

Now go try the variant again without me!
