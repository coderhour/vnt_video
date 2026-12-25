# 6 Letters, Only A and B, No Triples | AMC 8 Counting

## The question

Two letters, one rule. How many words can you spell?

Hi, I'm Vantee.

Here's an AMC 8-style puzzle. A six-letter word uses only the letters A and B.

It never has the same letter three times in a row. How many such words are there?

Is it thirteen, twenty-four, twenty-six, thirty-two, or sixty-four?

The words don't have to mean anything. Any row of six letters counts, like A, A, B, A, B, B.

But A, B, B, B, A, A is out. It has three B's in a row.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: grow the words

Welcome back! Let's grow the words from short ones. A word that follows the rule is good.

One letter gives two good words, A and B. Two letters give four: A A, A B, B A, and B B.

Now look at how a longer good word ends. Its last letter is a single or part of a double.

If it ends in a single letter, take that letter off. What's left is a good word, one letter shorter.

And we can go back in only one way: put on the letter that's different from the end.

If it ends in a double, take both letters off. What's left is a good word, two letters shorter.

Again, there's only one way back: add two of the other letter.

So each count is the last count, plus the one before that.

Three letters: four plus two is six. That's all eight words, minus the two triples. It fits!

Four letters: six plus four is ten. Five letters: ten plus six is sixteen.

Six letters: sixteen plus ten. So the number of words is…

Twenty-six words!

## Solution 2: cut into blocks

Here's a second way. Take a good word and cut it wherever the letter changes.

Every block is a single or a double, and the letters take turns.

So pick the block sizes and the first letter, and the whole word is fixed.

Now count the block patterns that add up to six. Sort them by how many doubles they have.

No doubles: six singles, just one pattern. Three doubles fill all six letters: one pattern too.

One double and four singles make five blocks. The double can sit in any of five places.

Two doubles and two singles make four blocks. Pick places for the doubles: four times three, then halve it.

We halve it because swapping the two doubles changes nothing. That's six patterns.

One plus five plus six plus one is thirteen patterns. Each can start with A or with B.

Two times thirteen is twenty-six again! Pick this one to see why the count works.

## Common traps

Now the wrong choices. Thirteen counts the block patterns, but forgets the choice of first letter.

Sixty-four counts every row of six A's and B's: two choices for each letter. It ignores the rule.

Thirty-two? That's what you'd get if you guessed that the rule throws out exactly half of those.

Twenty-four? That's what you'd get if you missed the pattern with three doubles.

But A, A, B, B, A, A never has three in a row, so it counts. So does B, B, A, A, B, B.

## Your turn: a looser rule

Your turn! Six letters again, only A and B. Now three in a row is fine, but four in a row is not.

How many such words are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Looser rule: the answer

Now a word can end in a single, a double, or a triple. So each count adds the last three counts.

With one, two or three letters, every word is good: two, four and eight.

Four letters: eight plus four plus two is fourteen. Five letters: fourteen plus eight plus four is twenty-six.

Six letters: twenty-six plus fourteen plus eight makes…

Forty-eight words!

## Recap

The big idea: cut the word into blocks that take turns. The rule sets the longest block.

Count the block patterns, then remember the first letter.

Now try it with claps and stomps. Keep the pattern going!
