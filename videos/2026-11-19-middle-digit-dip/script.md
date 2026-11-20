# The 330 Trap: Count the Middle-Digit Dips | AMC 8 Counting

## The question

Three hundred thirty is the answer that feels safe here. It's wrong.

Here's an AMC 8-style question about three-digit numbers.

How many have a middle digit that is smaller than both the first digit and the last digit?

The choices are two hundred four, two hundred forty, two hundred eighty-five, three hundred thirty, and four hundred five.

Hi, I'm Vantee.

Take five hundred twenty-seven. Its middle digit, two, is smaller than five AND smaller than seven. It counts!

Five hundred seventy-two does not. Its middle digit, seven, is the biggest of the three.

A tie fails too. In four hundred forty-six, the middle four is not smaller than the first four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by the middle digit

Welcome back! Let's sort the numbers into groups by their middle digit, starting with zero.

Middle zero: the first digit must be bigger than zero, so one to nine. That's nine choices.

The last digit must be bigger than zero too: nine choices again. Nine times nine is eighty-one.

Notice: the last digit CAN be zero, but zero never beats the middle. So both ends get the same choices.

Middle one: each end must be two to nine. Eight choices each, and eight times eight is sixty-four.

Middle two: three to nine, seven choices each. Seven times seven is forty-nine.

See the pattern? Each step up takes away one choice at BOTH ends.

Middle three gives six times six, thirty-six. Then twenty-five, sixteen, nine, and four for middle seven.

Middle eight: only nine is bigger. One times one, just nine hundred eighty-nine. Middle nine: no digit is bigger.

Pair them up to add. Eighty-one plus nine is ninety. Sixty-four plus sixteen is eighty.

Forty-nine plus one is fifty. Thirty-six plus four is forty. And twenty-five is left over.

Ninety plus eighty plus fifty plus forty plus twenty-five is two hundred eighty-five! Choice C.

## Solution 2: pick the digits first

Here's a slicker way. The middle digit is always the smallest. So let's pick the digits first!

Case one: all three digits are different, like two, five and seven.

The smallest goes in the middle. The other two go either way: five hundred twenty-seven, or seven hundred twenty-five.

Zero is safe here. If it's picked, it's the smallest, so it lands in the middle, never in front.

How many groups of three digits? Ten choices, then nine, then eight. That's seven hundred twenty picks in order.

Each group shows up in six orders: three spots, then two, then one. Seven hundred twenty over six is one hundred twenty groups.

Each group makes two numbers. One hundred twenty times two is two hundred forty.

Case two: the first and last digits match, like four hundred fourteen.

Pick two different digits. Ten times nine is ninety picks in order, and each pair is picked twice. Forty-five pairs.

The smaller digit goes in the middle, the bigger one at both ends. That's forty-five numbers.

Two hundred forty plus forty-five is two hundred eighty-five. It matches!

When would you pick this one? When the rule only cares about which digit is the smallest.

## Common traps

Choice A, two hundred four, is what you'd get if you skipped middle zero. That's two hundred eighty-five minus eighty-one.

Choice B, two hundred forty, is what you'd get if no digit could repeat. That misses the forty-five with matching ends.

Choice D, three hundred thirty, is what you'd get if you gave the last digit an extra choice: zero.

Middle zero would give nine times ten, middle one gives eight times nine, and so on. But zero never beats the middle!

Choice E, four hundred five, is what you'd get if the middle only had to beat the last digit.

Then the first digit is free: nine choices. And nine plus eight, down to one, is forty-five middle-and-last pairs.

## Your turn: ties allowed

Your turn! Same idea, but now ties are allowed.

How many three-digit numbers have a middle digit less than or equal to both the first and last digits?

Type your answer in the comments, then pause and work it out!

*(Pause and try it: 5 s countdown)*

Middle zero: now zero matters! The first digit is one to nine: nine choices. The last is zero to nine: ten.

Nine times ten is ninety. Middle one: each end is one to nine, so nine times nine, eighty-one.

Middles one to nine give the same squares as before, eighty-one down to one. That's two hundred eighty-five.

Ninety plus two hundred eighty-five is three hundred seventy-five!

## Recap

The big idea: sort by the middle digit, count the choices at each end, then add up the groups.

Before you give zero a choice, check that zero really fits there.

Now try sorting by the middle digit on other digit-rule questions. Happy counting!
