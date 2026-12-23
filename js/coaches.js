'use strict';
/* ---------- coaches: built-in replies, each with things to add ---------- */
const COL = {
  sleep: '#5b6fd6',
  fitness: '#d9573a',
  pilates: '#b7599a',
  food: '#2f8f5b',
  money: '#8a7420',
  style: '#a2589f',
  home: '#1b878f',
  study: '#3a72cc',
  lang: '#c2621f',
  content: '#c13f62',
  calm: '#4c7f97',
  main: '#d23f1f',
};
const avg = (o) => {
  const v = [...Array(7)].map((_, i) => o[add(today(), -i)]).filter((x) => x != null);
  return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : null;
};
const C = [
  [
    'main',
    'Day coach',
    'sunrise',
    'Plans the morning, closes the evening',
    [
      [
        'Plan my morning',
        'morning|start|where',
        () =>
          `You have ${plural(on(today()).filter((e) => !e.done[today()]).length, 'thing')} open today. Start with ten quiet minutes, then the first one on the list.`,
        [['Ten quiet minutes', 1, '07:40', 10, 'me']],
      ],
      [
        'Close my day',
        'evening|close|review',
        () => 'Two lines are enough: one thing that went well, one thing for tomorrow.',
        [['Two-line evening review', 0, '21:15', 5, 'me']],
      ],
      [
        'I’m overwhelmed',
        'overwhelm|tired|too much|rough',
        () => 'Then today gets smaller. I can keep three short things and set the rest aside.',
        'light',
      ],
    ],
  ],
  [
    'sleep',
    'Sleep coach',
    'moon',
    'Bedtime and better nights',
    [
      [
        'I can’t fall asleep',
        'fall|asleep|awake',
        () => 'Try a slow stretch with the lights low before bed, at the same time each night this week.',
        [['Stretch, lights low', 0, '22:00', 10, 'me', { repeat: { f: 'day', n: 1 } }]],
      ],
      [
        'How did I sleep?',
        'how|week|pattern',
        () =>
          avg(S.sleep)
            ? `Your average is ${avg(S.sleep)} hours over the last week. A fixed wake-up time is the easiest thing to try next.`
            : 'Log two or three nights on the Today screen and I can show an average.',
        [['Same wake-up time', 1, '07:00', 5, 'me']],
      ],
    ],
  ],
  [
    'fitness',
    'Fitness coach',
    'dumbbell',
    'Workouts that fit the week',
    [
      [
        'A short workout today',
        'short|today|20|min',
        () => 'Twelve minutes, no equipment. I found a gap in your day.',
        [['Full body workout', 0, '17:00', 12, 'sport', { wo: 'full' }]],
      ],
      [
        'Build a 4-week plan',
        'plan|week|strong',
        () => 'Three sessions a week for four weeks. Each week adds time to every move.',
        'plan',
      ],
    ],
  ],
  [
    'pilates',
    'Pilates coach',
    'flower-2',
    'Core, posture and control',
    [
      [
        'Core in 10 minutes',
        'core|10',
        () => 'Bridge, plank and slow reaches. Quality first, speed never.',
        [['Pilates core', 0, '18:00', 10, 'sport', { wo: 'core' }]],
      ],
      [
        'Two classes a week',
        'week|class',
        () => 'Tuesday and Thursday keep a rest day in between.',
        [['Pilates', 1, '18:00', 45, 'sport', { repeat: { f: 'week', n: 1, days: [2, 4] } }]],
      ],
    ],
  ],
  [
    'food',
    'Food coach',
    'salad',
    'Water, meals and shopping',
    [
      [
        'What’s for dinner?',
        'dinner|cook|eat',
        () => 'One pan: chickpeas, tomatoes, spinach and lemon over rice. About 25 minutes.',
        [['Cook one-pan chickpeas', 0, '18:30', 25, 'home']],
        ['Chickpeas', 'Tomatoes', 'Spinach'],
      ],
      [
        'Help me drink more',
        'water|drink',
        () => `You have had ${S.water[today()] || 0} of ${S.waterGoal} glasses. Tie one to something you already do.`,
        [['Glass of water with lunch', 0, '12:30', 5, 'me', { repeat: { f: 'day', n: 1 } }]],
      ],
    ],
  ],
  [
    'money',
    'Money coach',
    'piggy-bank',
    'A calm weekly look at spending',
    [
      [
        'Weekly money check',
        'week|check|spend',
        () => 'Fifteen minutes on Friday: open the account, name the three biggest costs, close it.',
        [['Money check', (5 - dow(today()) + 7) % 7, '17:00', 15, 'home', { repeat: { f: 'week', n: 1, days: [5] } }]],
      ],
      [
        'Find something to cancel',
        'cancel|save|subscription',
        () => 'List every subscription you pay for and cancel one this week.',
        [['Review subscriptions', 2, '19:00', 20, 'home']],
      ],
    ],
  ],
  [
    'style',
    'Style coach',
    'shirt',
    'Less time at the wardrobe',
    [
      [
        'Plan outfits for the week',
        'outfit|week|wear',
        () => 'Choose five on Sunday evening and hang them in order.',
        [['Choose five outfits', (7 - dow(today())) % 7, '19:00', 20, 'me']],
      ],
      [
        'Clear my wardrobe',
        'clear|declutter',
        () => 'One shelf at a time. Keep, repair or give away.',
        [['Sort one shelf', 1, '18:30', 15, 'home']],
      ],
    ],
  ],
  [
    'home',
    'Home coach',
    'house',
    'Small resets, not big cleans',
    [
      [
        'A 10 minute reset',
        'reset|tidy|clean',
        () => 'Set a timer. Kitchen surfaces, then the floor, then stop.',
        [['10 minute home reset', 0, '19:30', 10, 'home']],
      ],
      [
        'Weekly rhythm',
        'week|rhythm',
        () => 'One zone per session: bathroom one week, kitchen the next.',
        [['Clean one zone', 1, '10:00', 30, 'home', { repeat: { f: 'week', n: 1 } }]],
      ],
    ],
  ],
  [
    'study',
    'Study coach',
    'book-open',
    'Focus blocks and exams',
    [
      [
        'Two focus blocks',
        'focus|block|study',
        () => 'Two blocks of 25 minutes with a five minute break between.',
        [
          ['Focus block 1', 1, '09:00', 25, 'goal'],
          ['Focus block 2', 1, '09:30', 25, 'goal'],
        ],
      ],
      [
        'Revise for an exam',
        'exam|revise|test',
        () => 'Short recall sessions spread over days work better than one long night.',
        [
          ['Recall session', 1, '16:00', 20, 'goal'],
          ['Recall session', 3, '16:00', 20, 'goal'],
          ['Recall session', 6, '16:00', 20, 'goal'],
        ],
      ],
    ],
  ],
  [
    'lang',
    'Language coach',
    'languages',
    'A little speaking every day',
    [
      [
        'Ten minutes a day',
        'daily|ten|day',
        () => 'Five minutes of words, five minutes out loud.',
        [['Language practice', 0, '19:00', 10, 'goal', { repeat: { f: 'day', n: 1 } }]],
      ],
      [
        'Practise speaking',
        'speak|talk',
        () => 'Describe your day aloud for three minutes. Note the words you missed.',
        [['Speak for three minutes', 1, '08:30', 5, 'goal']],
      ],
    ],
  ],
  [
    'content',
    'Content coach',
    'clapperboard',
    'Ideas, filming and posting',
    [
      [
        'Plan three posts',
        'plan|post|three',
        () => 'Pick one topic and cut it three ways: a tip, a story and a mistake.',
        [
          ['Outline three posts', 1, '10:00', 30, 'work'],
          ['Film them in one go', 2, '11:00', 60, 'work'],
        ],
      ],
      [
        'I have no ideas',
        'idea|stuck',
        () => 'Write down the last five questions people asked you. Each one is a post.',
        [['List five questions', 0, '16:00', 10, 'work']],
      ],
    ],
  ],
  [
    'calm',
    'Calm coach',
    'wind',
    'Breathing and stress',
    [
      [
        'Breathe with me',
        'breathe|breath|panic|calm',
        () => 'In for four, hold for four, out for six. One minute is enough.',
        'breathe',
      ],
      [
        'Take a real break',
        'break|stress|walk',
        () => 'Leave the phone and walk for ten minutes.',
        [['Ten minute walk, no phone', 0, '15:00', 10, 'me']],
      ],
    ],
  ],
].map(([id, name, icon, about, q]) => ({ id, name, icon, about, q }));
