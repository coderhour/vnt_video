# How Does a Chatbot Pick Its Next Word? | Math Behind AI

## How does a chatbot write?

You ask a chatbot for a story, and it writes back, one word at a time.

How does it pick each next word? It's guessing, using chances!

Hi, I'm Vantee.

Today, you'll build a tiny next-word guesser, and work out its chances by hand.

Last time, an AI learned by walking downhill on its error, one small step at a time.

In a chatbot, those learned numbers have one main job: guessing what comes next.

## The next-word game

Let's play a game. Finish this: twinkle, twinkle, little…

Star! You didn't have to think hard. You've heard those words together many times.

A chatbot plays this game nonstop: guess a word, add it, then guess again.

To guess well, it needs to know which words tend to come next.

Let's build a tiny guesser that finds out by counting.

## A tiny story

Here's all the reading our guesser will ever do: a story with three sentences.

The cat saw the dog. The dog saw the cat. The cat saw the bird.

Our question: when the story says “the”, which word comes right after it?

First, find every “the”. There are six.

Now read the word right after each one.

Cat, dog, dog, cat, cat, bird.

## Counting chances

Let's count them. Cat comes three times, dog two times, and bird one time.

Three plus two plus one is six. And six is how many we found.

So cat came next three times out of six. That's three sixths.

Three sixths is the same as one half, because three is half of six.

As a percent, one half is fifty out of a hundred: fifty percent.

So after “the”, our guesser gives cat a fifty percent chance.

Your turn! After “the”, what's the chance that the next word is dog?

Pause and write it as a fraction, then comment your answer!

*(Pause and try it: 5 s countdown)*

Dog came next two times out of six. That's two sixths.

Divide the top and the bottom by two: one third. That's about thirty-three percent.

And bird came next one time out of six: one sixth, about seventeen percent.

Add them all up: three sixths, two sixths and one sixth make six sixths. One whole!

## The guesser's view

Here's how our guesser sees it: one bar for each word that can come next.

Cat fifty percent, dog thirty-three, bird seventeen. Together, one hundred percent.

A word that never came after “the”, like “saw”, gets a zero chance.

## Writing with chances

Now let's write! Start with “the”, and always pick the tallest bar.

After “the”, the tallest bar is cat. So: cat.

After cat, the most common next word in our story is saw. So: saw.

After saw, it's always “the”. And after “the”… cat again!

The cat saw the cat saw the cat saw the cat…

It's stuck in a loop!

## A longer memory

Why? Our guesser only remembers one word back. Every “the” looks the same to it.

Let it remember three words instead: cat, saw, the.

In our story, those three words are followed by dog once, and bird once.

Never cat! A longer memory can make much better guesses.

A new tiny story! I like pizza. I like cake. I want pizza. I like apples.

Which word comes after “I” most often? And what's its chance, as a percent?

Pause and work it out, then comment your answer!

*(Pause and try it: 5 s countdown)*

“I” comes four times. Like comes next three times, and want one time.

So like wins, three times out of four: three quarters.

Three quarters is seventy-five out of a hundred: seventy-five percent!

## It's called a language model

What you just built has a name: a language model.

A language model gives every possible next word a chance. Then one is picked, usually a likely one.

That word is added, and it all happens again, word after word.

## Real language models

Real chatbots run on giant language models.

They don't count word pairs like ours. They work out the chances with billions of learned numbers.

A language model from 2020, called GPT-3, has about one hundred seventy-five billion of them.

They were learned with a fancier version of last episode's downhill walk.

It trained on about three hundred billion pieces of text, guessing what comes next.

A piece is often a whole word, and sometimes just part of one.

And it doesn't look back just one word. It can look back up to two thousand forty-eight pieces.

Chatbots built on models like this then get extra training, to follow instructions and be helpful.

## Where it breaks

Here's a catch. A guesser doesn't have to take the tallest bar every time.

Picking other likely words too, ours could write: the dog saw the bird.

Every pair of words in it comes from our story. It sounds just right.

But in our story, the dog never saw the bird! Only the cat did.

Real language models also pick likely words, not checked facts.

They can sound sure, and still be wrong.

So when a fact matters, check it somewhere you trust.

## The math you used

Look at all the math you just used.

Counting, and fractions, like three sixths, which is one half.

Percents, and chances that add up to one whole. That's probability!

It's the same math from your math class, and it's how chatbots choose words.

## Last video's challenge

Before we wrap up: last video's challenge!

Steps of three: from zero to three, the error drops from twenty-five to four. Then six: one.

At six, three has error four and nine has sixteen. Both are bigger than one, so it stops at six.

A is the error, not w. B stops too soon. C, the bottom, gets skipped. E goes uphill. It's D!

## Your challenge

Now here's your challenge!

In a story of fifty words, the word red comes ten times. After it come: ball four times, car five times, and hat one time. What's the chance that the next word after red is ball? A, four percent. B, eight percent. C, forty percent. D, fifty percent. Or E, sixty percent.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So, how does a chatbot write? It works out the chances of each next word, again and again.

Next time: why the same question can get a different answer: the creativity dial. Stay curious!
