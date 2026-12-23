import type { QuizQuestion } from '../types/quiz';

export const designTwitter: QuizQuestion[] = [
  {
    question: 'Why does `postTweet` save a time with each tweet?',
    difficulty: 'Easy',
    answers: [
      'To compare tweets of different users by age',
      'To delete tweets that have become too old',
      'To find out which user posted the tweet',
      'To stop a user from posting the same tweet twice',
    ],
    correct: 0,
    explanation:
      'Each user has a separate list. One list is in order, but the feed mixes several lists. The time shows which of two tweets from different users is newer.',
  },
  {
    question: '`getNewsFeed` is about to pop for the first time. What does the heap hold?',
    difficulty: 'Easy',
    answers: [
      'Every tweet of each user in the feed',
      'The newest tweet of each user in the feed',
      'The 10 newest tweets of each user in the feed',
      'The oldest tweet of each user in the feed',
    ],
    correct: 1,
    explanation:
      'The newest tweet of all must be the newest one of some user. So one tweet per user is enough to start. Users without tweets add nothing.',
    solution: 'Heap merge',
  },
  {
    question: 'Each heap item also holds the user and an index. What are they for?',
    difficulty: 'Medium',
    answers: [
      'To find the next older tweet in the same list',
      'To put the newest tweet at the top of the heap',
      'To check that the user is still followed',
      'To show the name of the user in the feed',
    ],
    correct: 0,
    explanation:
      'After a pop, the tweet before it in the same list becomes a candidate. The user leads to the list, and the index minus one leads to the tweet. The order in the heap comes from the time.',
    solution: 'Heap merge',
  },
  {
    question: 'While gathering tweets, the code skips a followee who is the user. What goes wrong without this check?',
    difficulty: 'Medium',
    answers: [
      'A user who follows nobody gets an empty feed',
      "A user's own tweets are missing from the feed",
      "A user's own tweets come after all the other tweets",
      'A user who follows themselves sees their own tweets twice',
    ],
    correct: 3,
    explanation:
      "The feed starts with a copy of the user's own tweets. If users follow themselves, the loop would add the same tweets again. The heap solution avoids this with a set of users.",
    solution: 'Gather and sort',
  },
  {
    question: '`unfollow` only removes an id from a set. Why does no feed need an update?',
    difficulty: 'Medium',
    answers: [
      "The followee's tweets are deleted at the same time",
      'A feed never shows the tweets of people you follow',
      'Each feed is built from scratch when it is requested',
      'The next `postTweet` call updates all the feeds',
    ],
    correct: 2,
    explanation:
      "The code never saves a feed. `getNewsFeed` reads the current set of followees each time. So after an `unfollow`, the next feed simply leaves that user's tweets out.",
  },
  {
    question: 'A user follows 50 other people. All 51 have thousands of tweets. How many tweets does one `getNewsFeed` push into the heap?',
    difficulty: 'Hard',
    answers: ['51', '61', '10', '510'],
    correct: 1,
    explanation:
      'First it pushes the newest tweet of each of the 51 users. Then it pops 10 tweets, and after each pop it pushes the next older one from the same list. That makes 51 + 10 = 61. All the other tweets are never touched.',
    solution: 'Heap merge',
  },
  {
    question: 'Follow-up: to make reading fast, each new tweet is copied into a saved feed for every follower. What is the main problem?',
    difficulty: 'Hard',
    answers: [
      'One post by a user with millions of followers is very slow',
      'Reading one feed now needs a merge of all the lists',
      'A saved feed cannot keep its tweets in order of time',
      'A saved feed can hold only the tweets of one user',
    ],
    correct: 0,
    explanation:
      'The work moves from reading to posting. A post now costs one write per follower, and it takes more memory. Real systems often mix both: they copy most tweets, but merge the tweets of very popular users at read time.',
  },
];
