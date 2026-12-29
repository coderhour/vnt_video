# Digits 1, 2, 3, All Used: How Many? | AMC 8 Counting

## The question

Three digits, five spots, and nobody gets left out.

Hi, I'm Vantee.

This AMC 8-style puzzle builds five-digit numbers from just the digits one, two and three.

Each of those digits must be used at least once. How many numbers can you make?

Ninety-three, one hundred forty-seven, one hundred fifty, one hundred fifty-three, or two hundred forty-three?

At least once means repeats are fine. One, two, three, three, one works.

But one, one, two, two, one fails. It has no three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: remove the misses

Welcome back! Let's drop the hard rule for a moment. Any of the three digits can go in any spot.

Five spots, three choices each. Three times three times three times three times three is two hundred forty-three.

Now let's take away every number that misses a digit.

Which numbers have no three? Each spot has just two choices, one or two.

Five spots, two choices each. Two times two times two times two times two is thirty-two numbers.

Missing the one works the same way, and so does missing the two. Three groups of thirty-two make ninety-six.

Two hundred forty-three minus ninety-six leaves one hundred forty-seven. But did we take anything away twice?

Look at one, one, one, one, one. It has no two, and it has no three either.

So it sits in two groups, and we took it away twice. Once was enough!

The same goes for all twos, and for all threes. Any other number misses at most one digit.

So we put those three numbers back, once each. One hundred forty-seven plus three makes…

One hundred fifty numbers!

## Solution 2: sort by repeats

Here's another way: count the good numbers directly, sorted by how the digits repeat.

Each digit takes one spot. That leaves two extra spots.

Either one digit fills both extras, or two different digits fill one each. So there are two cases.

Case one: a triple and two singles, like one, one, one, two, three. Any digit can be the triple: three ways.

Place the two singles. The smaller one has five spots, then the larger one has four. That's twenty ways.

The triple fills the rest. Three times twenty is sixty numbers.

Case two: two pairs and a single, like one, one, two, two, three. Any digit can be the single: three ways.

The single has five spots. Then four spots are left for the two pairs.

Pick two of those four for the smaller pair. Order doesn't matter: four times three, over two, is six ways.

The other pair fills the rest. Three times five times six is ninety. Sixty plus ninety is one hundred fifty again!

When would you pick this one? When only a few repeat patterns are possible.

## Common traps

Choice A, ninety-three, counts the numbers that miss a digit: ninety-six minus three. We want the others!

Choice B, one hundred forty-seven, takes away the three groups and stops. It forgets to put three numbers back.

Choice D, one hundred fifty-three, puts back six instead of three.

But all ones was taken away twice, and it should be gone once. So it comes back just once.

Choice E, two hundred forty-three, forgets that every digit must be used.

## Your turn: four digits

Your turn! Now build four-digit numbers from the digits seven, eight and nine.

Again, each of the three digits must be used at least once. How many numbers can you make?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four digits: the answer

Four spots, three choices each: three times three times three times three is eighty-one numbers.

Leave out one digit, and each spot has two choices. That's sixteen numbers. Three groups make forty-eight.

All sevens, all eights and all nines were taken away twice. So put three numbers back.

Eighty-one minus forty-eight is thirty-three. Add the three, and you get…

Thirty-six numbers!

## Recap

The big idea: count everything, then take away the numbers that miss a digit.

Then ask: did I take anything away twice? If so, put it back once.

Happy counting, and I'll see you in the next video!
